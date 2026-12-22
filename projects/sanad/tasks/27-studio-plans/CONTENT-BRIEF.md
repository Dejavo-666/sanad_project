# Content brief: Content studio, plans and administration (task 27)

Written by Opus on 22 Dec 2026 for the content lane (`.agents/REMOTE-AGENT.md`, "Content lane"). DeepSeek writes the
code of task 27 at the same time, on GitHub. You write the words people read on the plans page, at a limit, in
groups, and on the administration and content studio screens, in English and Arabic. Read this whole file, the
task's `BRIEF.md` (with its "Builder notes", for what the screens do) and every item of
`projects/sanad/MISTAKES-TO-AVOID.md` before you write.

## Files

- `messages/en/plans.json` and `messages/ar/plans.json` (new; skeleton 1)
- `messages/en/studio.json` and `messages/ar/studio.json` (new; skeleton 2)
- `messages/en/admin.json` and `messages/ar/admin.json` (new; skeleton 3)
- `content/plan-texts.en.json` and `content/plan-texts.ar.json` (new; the shape in "Plan texts")
- `messages/en/documents.json`, `messages/ar/documents.json`, `messages/en/manualsearch.json`,
  `messages/ar/manualsearch.json`: ONLY the values listed under "Sentences to reword". Every other key and value
  stays exactly as it is.

All paths are under `projects/sanad/product/`. Nothing else. Do not change code, tests, other message files or
layout. If a text can only fit by changing code, say so in the run log's report and leave the code alone.

## How your text and DeepSeek's code meet (read first)

- Each new file must have **exactly the keys of its skeleton**, nested the same way, no key more, no key less.
  DeepSeek's code uses these keys with plain working text; yours replaces it key for key when the Opus review joins
  the two pieces of work. A missing or renamed key breaks the screen; an extra key is never shown.
- Keep every placeholder in braces exactly as the skeleton has it, in both languages.
- Plural messages: English uses `=0`, `one`, `other` where needed; Arabic uses `=0`, `one`, `two`, `few`, `many`,
  `other`. In lines about use and limits ("{used} of {limit}") always show the numbers, in every form.
- A value in the skeleton says what the text is for, sometimes with a draft. Write the real text; never leave a
  note in the file. Buttons 1 to 3 words, tabs and filters 1 to 2 words, help one or two plain sentences.

## Who reads this

1. **Everybody** (plans, limits, groups): an adult fixing their own home, car, garden or farm, in Jordan or nearby,
   often on a phone, perhaps in the middle of a job when the limit comes. Calm, warm, short. Say what happened,
   when it starts again, and what still works.
2. **An owner of a small business, a farm or a training centre** who invites people.
3. **The administrator and reviewers** (studio, admin): one or two people, not programmers. Exact and brief; no
   developer words (no "job", "token bucket", "slug", "payload", "null"). "Tokens" may appear once, explained.

Arabic is natural Modern Standard Arabic as people write it in good apps, not word for word from English; both
languages say the same thing.

## What the app really does (be honest; promise nothing else)

1. There is **no payment** in this version: no price, no checkout, no trial, no invoice, no "upgrade". An
   administrator sets a person's plan. Never write "buy", "subscribe", "upgrade now" or a price.
2. Limits: new guides (a month), messages to the expert and the project assistant together (a day), manual searches
   (a day), AI pictures (a month), saved manuals and documents (total), storage (total), people in a group.
   Days and months follow the person's own time zone.
3. **Never limited:** all lessons, safety information, emergency help, opening and following guides already made,
   records, sharing, downloading or deleting one's own data. In a running project with high risk, the assistant
   keeps answering at the limit.
4. A guide, message or picture that fails is given back.
5. At a limit nothing is lost or deleted; the typed text stays. If a plan gets smaller, saved things stay; only
   adding new ones waits.
6. There is also a daily AI spending limit for the whole app. It is a different message, already written elsewhere.
7. Groups: the owner invites by email address, gets a code once and passes it on themselves, because **Sanad sends no
   email**. The code works for 14 days, for that one address. Every member has the plan's own amounts; nothing is
   shared out. The owner sees only: name, finished courses, approved practical tasks. The owner never sees projects,
   conversations, photos, documents or quiz answers. Members can leave at any time and keep everything of theirs.
8. The studio writes drafts with AI. Automatic checks and a second AI reading look for mistakes; they do not prove a
   text is right. A person publishes it. "Reviewed by an expert" is given only after five points are checked, and any
   edit removes it. (There is a switch for publishing low-risk pieces automatically. It is off.)
9. Administrators cannot open private projects, conversations, photos or documents. Everything an administrator
   does is written in a log.

## Fixed wording (keep word for word)

- `plans.page.priceNotSet`: "Price not set" / "لم يُحدَّد السعر"
- `plans.page.noPayment`: "Payment is not set up in this version." / "الدفع غير مُفعَّل في هذه النسخة."
- `plans.limit.stillWorks` names lessons, safety information, emergency help and your existing guides.
- `plans.group.noEmail` says that Sanad does not send emails, so the owner passes on the code themselves.
- `studio.trust.general_ai` and `studio.trust.expert`: use the words the app already has for these two labels (look in
  `messages/*/academy.json`), so a reader sees one name for one thing.

## Rules for the text

1. A limit is not the person's mistake: no blame, no alarm, no "Oops". Good: "You have made 3 of 3 new guides this
   month. You can make more from 1 January." Bad: "Limit exceeded!"
2. Numbers and dates come from placeholders. Never write a limit's number yourself in any text; they can change.
3. The "school" plan is for training centres and vocational colleges with **adult** learners (the app is 18+): never
   children, pupils, parents or classrooms of minors.
4. No links or addresses anywhere (MISTAKES 22, 27).
5. Examples and placeholders sound like real people (MISTAKES 21, 28): "Al-Noor vocational training centre", a return
   reason like "The step about the capacitor must say to wait five minutes after unplugging."
6. Never say a text is "safe", "guaranteed" or "correct" because the automatic checks passed. They "found no
   problem".
7. Mistakes check: fill the run log's "## Mistakes check" with one row for every item of `MISTAKES-TO-AVOID.md` by id
   (`avoided` with the file that shows it, or `n/a` with why). A missing or vague row fails the pull request.

## Plan texts (`content/plan-texts.en.json`; the Arabic file has the same shape)

```json
{
  "version": 1,
  "plans": {
    "free": { "name": "Free", "description": "One sentence: everything you need for learning, and enough for a few repairs", "forWhom": "One short line: who it fits" },
    "premium": { "name": "Premium", "description": "", "forWhom": "People who repair and build often" },
    "business": { "name": "Business", "description": "", "forWhom": "A workshop or maintenance team" },
    "farm": { "name": "Farm", "description": "", "forWhom": "A farm and the people who work on it" },
    "school": { "name": "Training centre", "description": "", "forWhom": "A training centre or vocational college with adult learners" }
  }
}
```

Arabic names: مجاني، مميز، أعمال، مزرعة، مركز تدريب. Every `description` and `forWhom` is filled in both languages, without
numbers and without promising anything the list above does not say.

## Sentences to reword

- `documents.json`, `errors.document_limit_reached`: no longer "on the free plan". Keep `{maxDocuments}`. Say that the plan's
  limit of saved documents is reached, and that deleting an older manual makes room.
- `manualsearch.json`, the two values that say "all 5 manual searches" (`errorRateLimited` and `rate_limited`, wherever
  they are in the file): say that today's manual searches are used up and that more are possible tomorrow; no
  number.

## Skeleton 1: `messages/en/plans.json`

```json
{
  "page": {
    "eyebrow": "One or two words above the title: Your plan",
    "title": "Plans and use",
    "description": "One sentence: see what you have used and what each plan includes",
    "currentPlan": "Your plan: {plan}",
    "throughGroup": "Through the group {group}",
    "adminUnlimited": "One sentence for administrators: your use is counted but not limited",
    "usageTitle": "Heading: What you have used",
    "allPlansTitle": "Heading: All plans",
    "includes": "Small heading in a plan card: Includes",
    "yourPlanBadge": "Short badge on one's own plan",
    "priceNotSet": "Price not set",
    "noPayment": "Payment is not set up in this version.",
    "howToChange": "One sentence: an administrator sets plans; ask them if you need another one",
    "alwaysFreeTitle": "Heading: Always free, in every plan",
    "alwaysFree": "One or two sentences: all lessons, safety information, emergency help, your existing guides and records",
    "perPersonNote": "One sentence: in a group, everybody has these amounts for themselves",
    "openLink": "Link text on the profile page: Plans and use"
  },
  "metrics": {
    "guides": "New guides",
    "expert_messages": "Messages to the expert and the assistant",
    "manual_searches": "Manual searches",
    "illustrations": "AI pictures",
    "documents": "Saved manuals and documents",
    "storage": "Storage",
    "members": "People in the group"
  },
  "amounts": {
    "guides": "Plan card line with plural: {count} new guides a month",
    "expert_messages": "{count} messages a day",
    "manual_searches": "{count} manual searches a day",
    "illustrations": "{count} AI pictures a month",
    "documents": "{count} saved manuals and documents",
    "storage": "{size} of storage ({size} arrives as, for example, 1 GB)",
    "members": "Up to {count} people besides you",
    "noMembers": "For one person"
  },
  "usage": {
    "usedOf": "{used} of {limit}",
    "resets": "Starts again on {date}",
    "noReset": "Does not start again; deleting makes room",
    "barLabel": "For screen readers: {metric}: {used} of {limit} used"
  },
  "limit": {
    "title": {
      "guides": "Short heading: this month's new guides are used up",
      "expert_messages": "Today's messages are used up",
      "manual_searches": "Today's manual searches are used up",
      "illustrations": "This month's AI pictures are used up",
      "documents": "No room for another document",
      "storage": "Your storage is full",
      "members": "The group is full"
    },
    "used": "You have used {used} of {limit}.",
    "resetsAt": "You can go on from {date}.",
    "makeRoomDocuments": "Delete a manual you no longer need to add a new one.",
    "makeRoomStorage": "Delete files you no longer need to make room.",
    "makeRoomMembers": "Remove a member or cancel an open invitation to make room.",
    "stillWorks": "Lessons, safety information, emergency help and your existing guides still work.",
    "textKept": "What you wrote is still in the box.",
    "seePlans": "Link: See plans and use",
    "picturesSkipped": "Note on a guide: some pictures were left out because this month's AI pictures are used up. The guide is complete without them."
  },
  "group": {
    "title": "Heading: Your group",
    "intro": "One or two sentences for an owner: people you invite use this plan's amounts, each for themselves",
    "name": "Field: Group name",
    "namePlaceholder": "Al-Noor vocational training centre",
    "create": "Button: Create group",
    "rename": "Button: Rename",
    "members": "Heading: Members",
    "memberCount": "With plural, number always shown: {count} of {limit} people",
    "noMembers": "Empty state: nobody has joined yet",
    "inviteTitle": "Heading: Invite somebody",
    "inviteEmail": "Field: Their email address",
    "inviteEmailHelp": "One sentence: the address they use to sign in to Sanad",
    "invite": "Button: Make a code",
    "codeTitle": "Heading above the new code",
    "codeOnce": "One sentence: copy it now, it is shown only this once; it works for 14 days and only for {email}",
    "noEmail": "Sanad does not send emails, so pass the code on yourself.",
    "copyCode": "Button: Copy code",
    "copied": "Code copied",
    "openInvites": "Heading: Open invitations",
    "inviteExpires": "Works until {date}",
    "cancelInvite": "Button: Cancel invitation",
    "progressCourses": "Column: Finished courses",
    "progressTasks": "Column: Approved practical tasks",
    "progressNone": "Nothing finished yet",
    "removeMember": "Button: Remove",
    "removeConfirm": "Question: remove {name}? They keep everything of their own and go back to their own plan.",
    "delete": "Button: Delete group",
    "deleteConfirm": "Question: delete the group {group}? Members go back to their own plans; nobody loses their own things.",
    "joinTitle": "Heading: Join a group",
    "joinHelp": "One sentence: type the code the group's owner gave you",
    "code": "Field: Code",
    "checkCode": "Button: Continue",
    "codeWrong": "One message for every reason: this code does not work for your account; check it or ask for a new one",
    "tooManyTries": "Too many tries; try again in an hour",
    "consentTitle": "Heading: What {group} will see",
    "consentSees": "Your name, the courses you finish and your approved practical tasks.",
    "consentNever": "Never your projects, conversations, photos, documents or quiz answers.",
    "consentLeave": "You can leave at any time. The owner then sees nothing more, and you keep everything of yours.",
    "consentTick": "Tick box: I agree that {group} sees this",
    "join": "Button: Join",
    "joined": "You have joined {group}",
    "memberOf": "You are in the group {group}",
    "leave": "Button: Leave group",
    "leaveConfirm": "Question: leave {group}? You go back to your own plan and keep everything of yours.",
    "left": "You have left the group",
    "alreadyInGroup": "You are already in a group; leave it first",
    "ownerCannotJoin": "You have a group of your own; delete it before joining another",
    "notInPlan": "One sentence: your plan is for one person"
  }
}
```

## Skeleton 2: `messages/en/studio.json`

```json
{
  "list": {
    "title": "Content",
    "description": "One sentence: write new pieces, review them, and look after lessons and shared fixes",
    "new": "Button: New piece",
    "tabs": { "review": "Waiting", "pieces": "Pieces", "lessons": "Lessons", "fixes": "Shared fixes" },
    "filters": { "kind": "Kind", "field": "Field", "status": "State", "reportedOnly": "Reported only", "all": "All" },
    "empty": { "review": "Nothing is waiting", "pieces": "No pieces yet", "lessons": "No lessons match", "fixes": "No shared fixes match" },
    "reports": "Plural, number always shown: {count} reports",
    "uses": "Used {count} times, with plural",
    "solved": "Solved {count}",
    "notSolved": "Not solved {count}",
    "outdated": "Badge: Check again",
    "updated": "Changed on {date}"
  },
  "kinds": {
    "lesson": "Lesson",
    "tool_guide": "Tool guide",
    "component": "How a part works",
    "troubleshooting": "Finding a fault",
    "project_guide": "Project guide"
  },
  "status": {
    "draft": "Draft",
    "checking": "Being written and checked",
    "review": "Waiting for review",
    "published": "Published",
    "returned": "Sent back",
    "hidden": "Hidden"
  },
  "trust": { "general_ai": "The app's existing label", "expert": "The app's existing label" },
  "form": {
    "title": "New piece",
    "kind": "Kind",
    "field": "Field",
    "level": "Level",
    "module": "Module (for a lesson)",
    "replaceLesson": "Improve an existing lesson instead (optional)",
    "replaceHelp": "One sentence: the result opens as a draft in the lesson editor; readers keep seeing the present lesson",
    "titleEn": "Title in English",
    "titleAr": "Title in Arabic",
    "titlePlaceholder": "Clean the filter of a split air conditioner",
    "firstLanguage": "Write first in",
    "firstLanguageHelp": "One sentence: it is always made in both languages; the second follows the first",
    "objectives": "What the reader can do afterwards",
    "objectivesHelp": "2 to 6 points, one on each line",
    "sources": "Your documents to use as sources",
    "sourcesHelp": "One or two sentences: up to 5; exact values (torque, pressure, electrical values) are used only when a source has them",
    "add": "Button: Add to the list",
    "batch": "Plural, number always shown: {count} of 10 in the list",
    "remove": "Button: Remove",
    "costTitle": "Expected cost",
    "costAverage": "About {cost} for this list, from the average of earlier pieces",
    "costRough": "About {cost} for this list. This is a rough estimate, because there are few earlier pieces.",
    "budgetLeft": "{amount} of today's AI budget is left",
    "budgetOver": "One or two sentences: this may cost more than is left today; pieces that do not fit wait as drafts until tomorrow",
    "start": "Button: Start writing",
    "started": "Writing has started. You can leave this page."
  },
  "review": {
    "preview": "As readers see it",
    "english": "English",
    "arabic": "Arabic",
    "checksTitle": "Automatic checks",
    "checksClean": "The automatic checks found no problem. They do not prove that the text is right.",
    "checksIssues": "Plural, number always shown: {count} points to look at",
    "criticTitle": "Second reading by AI",
    "criticClean": "The second reading found no problem. Read it yourself before you publish.",
    "criticFailed": "The second reading could not run, so read this piece with extra care.",
    "quote": "In the text",
    "severity": { "low": "Small", "medium": "Medium", "high": "Serious", "critical": "Dangerous" },
    "sourcesTitle": "Sources",
    "noSources": "Written without a document as a source",
    "reportsTitle": "Reports from readers",
    "risk": "Risk",
    "raiseRisk": "Button: Raise the risk",
    "publish": "Button: Publish",
    "publishHelp": "One sentence: it is published with the label {label}",
    "approveTitle": "Approve as an expert",
    "approveHelp": "One sentence: tick all five only if you checked them yourself",
    "checklist": {
      "correct": "The content is correct",
      "complete": "No step or tool is missing",
      "safe": "The safety steps are right and complete",
      "sources": "I checked the values against the sources",
      "language": "The language is natural in English and Arabic"
    },
    "approve": "Button: Approve",
    "sendBack": "Button: Send back",
    "reason": "What needs to change",
    "reasonPlaceholder": "The step about the capacitor must say to wait five minutes after unplugging.",
    "hide": "Button: Hide",
    "show": "Button: Show again",
    "hideConfirm": "Question: hide it? Readers can no longer open it.",
    "retry": "Button: Write again",
    "failed": "Writing did not finish. Nothing was published.",
    "changedByOther": "Somebody else has already changed this. Reload to see the newest version.",
    "done": { "published": "Published", "approved": "Approved", "returned": "Sent back", "hidden": "Hidden", "saved": "New version saved; it waits for review" }
  },
  "versions": {
    "title": "Versions",
    "version": "Version {number}",
    "by": "{name}, {date}",
    "byDeleted": "Deleted account, {date}",
    "compare": "Button: Compare",
    "changed": "Changed",
    "added": "Added",
    "removed": "Removed",
    "same": "No difference",
    "restore": "Button: Use this version again",
    "restoreConfirm": "One or two sentences: it becomes a new version and has to be reviewed again",
    "note": "What changed (optional)",
    "edit": "Button: Edit",
    "editLosesExpert": "After you save, the piece loses its expert review and waits for a new one. Readers keep seeing the published version until then."
  },
  "outdated": {
    "label": "Check again after",
    "help": "One sentence: on this date it comes back to the waiting list",
    "stillCorrect": "Button: Still correct",
    "marked": "Checked. It comes back on {date}."
  },
  "lessons": { "openEditor": "Edit lesson", "openHistory": "Versions", "approve": "Approve {language}" },
  "fixes": {
    "overview": "Overview",
    "preparation": "Preparation",
    "steps": "Steps",
    "troubleshooting": "If something goes wrong",
    "finalCheck": "Final check",
    "toQueue": "Button: Send for review",
    "checkFailed": "One sentence: this change was not saved because the checks found a problem"
  },
  "reports": {
    "looked": "Button: Looked at",
    "openCase": "Link: Decide in moderation",
    "noName": "One sentence: names of people who report are never shown"
  },
  "library": {
    "eyebrow": "Guide",
    "sectionTitle": "Heading on a field's page: Guides for this field",
    "showAll": "Show all",
    "sources": "Sources",
    "sourcesNote": "One sentence: the documents themselves are not part of the page",
    "updated": "Last changed on {date}"
  }
}
```

## Skeleton 3: `messages/en/admin.json`

```json
{
  "hub": {
    "title": "Administration",
    "description": "One sentence",
    "openLink": "Link text on the profile page",
    "waiting": "Plural, number always shown: {count} waiting",
    "cards": {
      "moderation": { "title": "Moderation", "text": "Posts, comments and reports" },
      "content": { "title": "Content", "text": "New pieces, lessons and shared fixes" },
      "reviews": { "title": "Practical tasks", "text": "Learners' work waiting for a reviewer" },
      "users": { "title": "People", "text": "Roles, plans and sharing" },
      "usage": { "title": "AI use", "text": "Cost, failures and budget" },
      "regional": { "title": "Suppliers and prices", "text": "Suggestions waiting for approval" },
      "pictures": { "title": "Lesson pictures", "text": "Lessons that still need pictures" },
      "domains": { "title": "Manufacturer websites", "text": "Sites that count as official" },
      "sources": { "title": "Document sources", "text": "Manuals found on the web, to confirm" },
      "settings": { "title": "Settings", "text": "Arabic font and automatic publishing" }
    }
  },
  "users": {
    "title": "People",
    "privacy": "One sentence: private projects, conversations, photos and documents cannot be opened here",
    "search": "Name or email address",
    "searchButton": "Search",
    "noResults": "Nobody found",
    "joined": "Joined on {date}",
    "projects": "Plural, number always shown: {count} projects",
    "conversations": "Plural, number always shown: {count} conversations",
    "role": "Role",
    "roles": { "user": "User", "reviewer": "Reviewer", "admin": "Administrator" },
    "roleHelp": "One or two sentences: a reviewer approves content and practical tasks; an administrator can also manage people and settings",
    "roleConfirm": "Question: make {name} {role}?",
    "plan": "Plan",
    "save": "Save",
    "saved": "Saved",
    "lastAdmin": "This is the last administrator. Make somebody else an administrator first.",
    "sharingPaused": "Sharing paused until {date}",
    "pauseSharing": "Pause sharing",
    "pauseDays": "Plural: for {count} days",
    "pauseReason": "Reason (the person sees it)",
    "resumeSharing": "Allow sharing again"
  },
  "usage": {
    "title": "AI use",
    "period": "The last 30 days",
    "dayNote": "One sentence: days follow the clock of the computer Sanad runs on, like the budget",
    "budgetToday": "Today: {spent} of {budget}",
    "byDay": "Cost by day",
    "byPurpose": "By purpose",
    "byModel": "By model",
    "day": "Day",
    "purpose": "Purpose",
    "model": "Model",
    "calls": "Calls",
    "failures": "Failed",
    "tokens": "Tokens",
    "tokensHelp": "One sentence: tokens are the small pieces of text the AI reads and writes; the price is counted by them",
    "cost": "Cost",
    "chartLabel": "For screen readers: cost by day, highest {cost} on {date}",
    "empty": "No AI use in this time",
    "projectsTitle": "Projects",
    "projectsRunning": "Running",
    "projectsFinished": "Finished",
    "outcomesTitle": "Final checks",
    "outcomeSolved": "Solved",
    "outcomePartly": "Partly solved",
    "outcomeNotSolved": "Not solved",
    "maskedTitle": "Values left out",
    "maskedHelp": "One or two sentences: how often a guide says to look up a value because no source had it"
  },
  "domains": {
    "title": "Manufacturer websites",
    "help": "One or two sentences: manuals from these sites count as official, so add only a site that you checked belongs to the manufacturer",
    "domain": "Website",
    "domainPlaceholder": "bosch-home.com",
    "manufacturer": "Manufacturer",
    "note": "How did you check it?",
    "notePlaceholder": "The address is printed in the washing machine's manual.",
    "add": "Add",
    "added": "Added",
    "remove": "Remove",
    "removeConfirm": "Question: remove {domain}? Manuals from it no longer count as official.",
    "invalid": "One sentence: type only the site's name, without https and without a page",
    "tooBroad": "One sentence: this name is shared by many websites; type the manufacturer's own site",
    "exists": "This site is already in the list"
  },
  "sources": {
    "title": "Document sources",
    "help": "One or two sentences: manuals the app found on the web; confirm that the document really belongs to this manufacturer and model",
    "foundAt": "Found at",
    "model": "Model",
    "confirm": "Confirm",
    "confirmed": "Confirmed",
    "empty": "Nothing to confirm"
  },
  "settings": {
    "title": "Settings",
    "font": "Arabic font",
    "fontHelp": "One or two sentences: used for everybody who has not chosen a font for themselves",
    "autoPublish": "Publish low-risk pieces automatically",
    "autoPublishHelp": "Two sentences: only pieces with low risk and no finding in both checks; they carry the label for unreviewed AI text. Off means a person publishes every piece.",
    "saved": "Saved"
  }
}
```

## Done when

- `bash scripts/agent-quick-check.sh content` passes.
- Both languages have the same keys and placeholders, every key of the three skeletons exists, no other key was
  added, and no skeleton note is left in a value.
- Every sentence is true for the list "What the app really does".
- The Arabic was read once more on its own, as a reader would, and reads naturally; numbers and Latin names do not
  break the line direction.
- The run log has the full Mistakes check, and `Files changed` lists only the files above.
