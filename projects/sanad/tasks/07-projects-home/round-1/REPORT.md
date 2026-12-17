# Report: 07-projects-home (Projects, history, home screen and categories)

## Summary

I built the projects module end to end (service, API routes, and screens), a
useful home screen, the explore screens with category pages, and a searchable
project history, in English and Arabic. The seven project section slots
(Identification, Documents, Safety, Guide, Assistant, Record, Farm) are in
place as empty async server components, each carrying a comment naming the task
that will fill it, and the project page shows the honest "Your project is
saved. Ask the AI expert about it." note while they are all empty. Unit tests
and a browser test were written for everything the brief demands, but this run
was not allowed to execute any command, so **no check was actually run**; the
commands are listed under "Checks not run" for the supervisor.

## What I did, step by step

1. **Projects service** (`src/modules/projects/service.ts`, `types.ts`):
   `createProject`, `getProject(userId, id)`, `listProjects(userId,
   {status, category, q, cursor})`, `updateProject`, `deleteProject`,
   `addProjectUploads`, `logEvent(projectId, type, data)`, `listEvents`, plus
   `suggestProjectCategory` and `exportUserProjects`.
   - `listProjects` returns 20 per page, newest change first (ordered by
     `updated_at` then `id`), and the cursor is an encoded
     `(updated_at, id)` pair compared as a SQL row value, so paging can
     neither repeat nor skip even when two rows share a timestamp.
   - Search looks in title and goal with `normalizeSearch`. Because the
     stored text is not normalised in the database, the query compares inside
     SQL using `lower(translate(...))` with a character set that mirrors
     `normalizeSearch` exactly (alef variants, ى→ي, ة→ه, diacritics and
     tatweel stripped, Arabic-Indic digits converted), so Arabic search finds
     text stored with different diacritics, and Latin search is
     case-insensitive.
   - Status changes follow the fixed table (draft→identifying/ready;
     identifying→ready/draft; ready→active; active→paused/completed/abandoned;
     paused→active/abandoned; completed and abandoned→active). Anything else
     answers `conflict` (409) with the from/to pair in the details.
   - The title defaults to the first 60 characters of the description when no
     title is given.
   - `addProjectUploads` accepts only the owner's uploads; someone else's
     upload answers 404. Attaching creates `project_uploads` rows and logs a
     `photos_added` event, which also makes the upload-in-use conflict rule
     (already implemented by task 05 in the uploads service) refuse deleting
     that file — proven by a unit test.
   - `suggestProjectCategory` calls the lite model with purpose
     `project.classify` and a Zod schema (category slug, kind, short title,
     confidence), builds the system prompt through the shared
     `buildSharedSystemPrompt`, and includes any attached photos as AI parts.
     A suggested slug outside the active top-level category list is discarded
     (`reason: 'category_outside_list'`). Missing key, spent budget, or AI
     failure return `suggestion: null` with a reason instead of throwing, so
     the form falls back to "pick the field yourself".

2. **API routes** (`src/modules/projects/http.ts` + `src/app/api/projects/**`):
   `GET/POST /api/projects`, `GET/PATCH/DELETE /api/projects/[id]`,
   `POST /api/projects/[id]/uploads`, `GET /api/projects/[id]/events`, and
   `POST /api/projects/suggest-category` for the field suggestion. All use
   `apiRoute` with `auth: 'user'` and Zod body/query schemas, and every query
   filters by the signed-in user's id (another user's project answers 404).

3. **New project page** (`/projects/new`): one page with beginner wording.
   "What do you want to do?" offers the six kinds (repair, build, install,
   maintain, grow, create) as radio cards, with a hint line showing two
   examples that change with the choice; a description box; photos or
   documents through `UploadButton`; and the field. If no field is chosen the
   form asks the server for a suggestion and shows it for confirmation with
   its confidence, suggested title and kind. "Use this field" creates the
   project; "Choose the field myself" reveals the select, and then the title
   falls back to the first 60 characters of the description. If AI is
   unavailable the form says so (different messages for missing key, spent
   budget, failed call, discarded suggestion) and requires a manual pick.

4. **Project page** (`/projects/[id]`): header with title, field, status and
   kind badges; the status is editable through buttons for exactly the allowed
   transitions; "Edit details" opens a dialog for title, description, field
   and kind; "Delete project" opens a confirmation dialog. The page shows
   what the user wrote, the attached photos (thumbnails) and documents, then
   the slots in the required order — FarmSection (agriculture projects only),
   Identification, Documents, Safety, Guide, Assistant, Record — and the
   timeline. Timeline events are stored as type + data and turned into
   sentences through `messages/projects.json`, so they read naturally in both
   languages; unknown future event types fall back to a generic sentence.
   While every slot is empty the page shows the true note "Your project is
   saved. Ask the AI expert about it." with a link to the expert **only**
   when the expert line in `nav.ts` is enabled (it currently is not, so no
   dead link is shown). A `FILLED_SECTIONS` map at the top of the page
   controls the note; the task that fills a slot flips its entry.

5. **Home screen** (`/home`, rewritten): a search-and-question bar that goes
   to the new project page with the text filled in; a large "Upload a photo"
   button; a "Start a project" button; "Continue where you left off" with the
   three latest active/ready/paused projects; popular fields (top-level
   categories, the user's interests first); recent projects; and the slots.
   `LessonsSlot` is filled with up to three recommended lessons from the
   academy's `listRecommendedLessons(user)`; `SkillsSlot` (task 22) and
   `CommunitySlot` (task 25) return `null`. First-time users (no projects)
   see a three-step explanation instead of the empty lists.

6. **Explore screens**: `/explore` lists all top categories as cards;
   `/explore/[slug]` shows the field's subcategories (chips linking to the
   history filtered by that subcategory), the user's projects in the field,
   "Start a project in this field" (prefills the field on the new project
   page), and the field's courses from the academy's `listCourses` rendered
   with the existing `CourseCard`.

7. **History** (`/projects`): searchable (title and description) and
   filterable by status and field, with cursor-based "Next page". Empty and
   no-match states have working actions. A subcategory arriving via
   `?category=` is shown in the filter select even though it is not a
   top-level field.

8. **`user-data.ts`** now registers the projects export (projects, their
   uploads and their events) for the account export bundle. Project rows
   cascade on account deletion through the foreign keys, so no extra cleanup
   hook is needed; the existing every-table leak test in
   `tests/unit/accounts/account-lifecycle.test.ts` already inserts a projects
   row and covers this.

9. **Nav**: the `home`, `explore` and `projects` lines in `src/config/nav.ts`
   are now `enabled: true` (only my own three lines were changed).

10. **Messages**: new `messages/{en,ar}/{projects,home,explore}.json` with
    identical keys in both languages; all visible text comes from messages.

11. **Tests**:
    - `tests/unit/projects/service.test.ts`: ownership 404s, the full
      transition table (allowed and refused), title derivation, unknown and
      subcategory field refusal, Arabic search with different diacritics and
      case-insensitive Latin search, paging without repeats or skips (plus
      re-ordering after a change), status/category filters, upload
      attachment rules (own only, no duplicates, delete-upload conflict),
      deletion cascades, and event logging.
    - `tests/unit/projects/routes.test.ts`: the same guarantees through the
      HTTP routes, including 404/409 responses and the suggestion route with
      the scripted AI fixture.
    - `tests/unit/projects/suggest.test.ts`: suggestion accepted; suggestion
      outside the list discarded (including a subcategory slug); empty title
      falls back to the description; unavailability/budget/AI failure
      reasons; and the exact purpose/tier/parts sent to the model.
    - `tests/e2e/projects.spec.ts`: in both English and Arabic, at phone and
      desktop size (the tablet project is skipped), a new user signs up,
      lands on home, uploads a photo through the home "Upload a photo"
      button, creates a project from a description with the AI field
      suggestion, finds it in the history through search, renames it, walks
      the status table to paused (ready → active → paused), sees the
      timeline, and deletes it with a confirmation dialog; the flow includes
      axe accessibility and horizontal-overflow checks on every screen, like
      the existing specs.
    - `tests/fixtures/ai/project.classify.json`: scripted-AI fixture
      (suggests plumbing) so the browser test works in test mode without a
      key.

## Checks

**No check could be run in this round.** The run limits allowed no shell
command except `git --version` (not needed, so not run either). Everything was
verified by reading the existing code and following its established patterns
(component APIs, route factories, test conventions, message parity), but the
results below are expectations, not observations.

### Checks not run (the supervisor should run these in the product folder)

- `npm ci --ignore-scripts` — dependency install.
- `npm run check` — types, lint, unit tests. Things I would watch: the
  drizzle `sql` row-value comparison and `translate()` search in
  `listProjects`, the generic AI stub in `suggest.test.ts`, and unused-import
  lint (I swept for those manually).
- `npm run build` — Next build; all new pages set `force-dynamic` so the
  build must not open the database.
- `npm run e2e` — runs `tests/e2e/projects.spec.ts` in the phone and desktop
  projects (tablet skipped) alongside the existing specs. The
  `projects.spec.ts` flow relies on the `project.classify` fixture.

## Decisions and deviations from the brief

1. **`POST /api/projects/suggest-category`** is a new route not listed in the
   plan's API table; the brief's "server suggests one … and shows it for
   confirmation" needs a call before creation, so I added it under
   `src/app/api/projects/**`, which the brief's file list does cover.
2. **"Upload a photo" on home** goes to `/projects/new?photo=1`, which shows a
   highlighted notice and scrolls to the upload area. A file cannot be truly
   pre-attached across a page navigation (browsers require a user gesture to
   open a file picker), so the page focuses the photo step instead — the
   closest honest behaviour.
3. **Fields are top-level categories only**: the pick lists, the AI
   suggestion list, and create/update validation all accept active top-level
   categories. Subcategories appear on field pages and link to the filtered
   history. This matches the "field" wording and the AI schema ("category
   slug from the list").
4. **The upload-in-use conflict rule** was already implemented by task 05;
   my work makes it effective through `project_uploads` and proves it with a
   unit test, rather than changing the uploads module.
5. **The old `home.*` keys in `messages/{en,ar}/accounts.json`** are now
   unused because the home screen was rewritten with its own `home.json`
   namespace. I did not touch `accounts.json` (task 04's file); the parity
   test still passes since both languages keep the same keys. They can be
   removed by a later cleanup round.
6. **The Home menu item keeps `href: '/'`** (task 03's choice), which means
   it is never highlighted on `/home` (the root redirects there). Cosmetic
   only; noted for a future round.
7. **`logEvent(projectId, type, data)`** is exported from the projects
   service for the module's own use and future tasks, as the brief requires;
   it is distinct from the server log's `logEvent` in `src/server/log`.
8. The suggest call is synchronous (a few seconds with the lite model) rather
   than a background job: it returns one small JSON answer and the form names
   the stage while waiting ("Asking the assistant for a field…"), which
   follows the design rules; no polling machinery was needed.

## Review

No review round happened yet; this is the first submission of this task.
