# Content brief: Moderation and verified community knowledge (task 26)

Written by Opus on 21 Dec 2026 for the content lane (`.agents/REMOTE-AGENT.md`, "Content lane"). DeepSeek writes the
code of task 26 at the same time, on GitHub. You write the words people read on the moderation screens, the
community rules page, and a few community sentences that change because posts are now checked automatically, in
English and Arabic. Read this whole file, the task's `BRIEF.md` (with its "Builder notes", for what the screens do)
and every item of `projects/sanad/MISTAKES-TO-AVOID.md` before you write.

## Files

- `messages/en/moderation.json` and `messages/ar/moderation.json` (new; the skeleton below)
- `content/safety/community-policy.en.json` and `content/safety/community-policy.ar.json` (new; the shape below)
- `messages/en/community.json` and `messages/ar/community.json`: ONLY the values of the keys listed under
  "Community sentences to reword", plus the one new key `report.reasons.copyright`. Every other key and value stays
  exactly as it is.

All paths are under `projects/sanad/product/`. Nothing else. Do not change code, tests, other message files or
layout. If a text can only fit by changing code, say so in the run log's report and leave the code alone.

## How your text and DeepSeek's code meet (read first)

- `moderation.json` must have **exactly the keys of the skeleton below**, nested the same way, no key more, no key
  less. DeepSeek's code uses these keys and writes plain working text for them so its tests can run. Your text
  replaces DeepSeek's key for key when the Opus review joins the two pieces of work. A missing or renamed key breaks
  the screen; an extra key is never shown.
- Keep every placeholder in braces exactly as the skeleton has it (`{count}`, `{until}`, `{days}`, `{handle}`,
  `{title}`, `{reason}`, `{min}`, `{max}`), in both languages. Plural messages keep the ICU form `{count, plural, ...}`; Arabic
  plurals use `=0`, `one`, `two`, `few`, `many`, `other` and show the number itself (MISTAKES: a counter in Arabic
  dual or singular carries no digit). The unit test `tests/unit/messages.test.ts` checks that both languages have
  the same keys and placeholders.
- Each value in the skeleton says what the text is for, sometimes with a draft. Write the real text; never leave a
  skeleton note in the file. Buttons 1 to 3 words, tabs and filters 1 to 2 words, help text one or two plain
  sentences.
- The policy files must keep the shape and the section ids below; the app checks both languages have the same ids
  and the same number of points in each section.

## Who reads this

An adult fixing their own home, car, garden or farm, in Jordan or nearby, often on a phone. Plain, warm, short.
Arabic is natural Modern Standard Arabic as people write it in apps (not word for word from English). Arabic and
English say the same thing. Two readers here: the person whose post was held or turned down (they may be annoyed:
be clear, respectful, and say exactly what to change), and the reviewer working through the queue (be brief and
exact).

## What the app really does (be honest; promise nothing else)

1. Every post and every edit is checked before others see it: first by fixed rules in the app, then by an AI check.
   Comments with nothing suspicious appear at once and are checked right after; others wait.
2. The result is one of: published; shown with a warning and not recommended ("limited"); not published, with the
   reason and how to correct it; or waiting for a person (a Sanad reviewer). If the AI check cannot run, the post
   waits for a person; it is never published unchecked.
3. The author always sees the status and the reason, can correct the post (the correction is checked again), and
   can ask once for a person to look at a decision.
4. Reports: anyone can report a post, comment, lesson or shared fix. When three different people report the same
   thing, or a reviewer reports it as unsafe, it is hidden until a reviewer looks at it. Reporters are never named
   to the author. One report per person per item.
5. Reviewers can publish, limit, turn down or remove, warn the user, or dismiss the reports, always with a reason.
   Administrators can also pause someone's sharing for 1, 7 or 30 days.
6. "Reviewed by an expert": a reviewer checked this exact version of a project post (cause fits the symptoms, steps
   safe and complete, parts fit, values have sources). Any edit removes the mark. It is still community
   experience, never manufacturer information.
7. Gas, mains electricity, brakes, steering, work at height and chemicals: advice to skip or bypass a safety step
   (removing the earth, bypassing a fuse or RCD, mixing cleaning chemicals, working under a car held only by a jack)
   is turned down; work that needs a licensed professional is never published as instructions.

There is no appeal beyond the one review, no e-mail or push notification, no private messages. Do not mention them.

## Fixed wording (keep word for word)

- `verify.badge`: "Reviewed by an expert" / "راجعه خبير"
- `similar` label already exists in another file; do not add one.
- `reasons.ai_unavailable` must say that the automatic check could not run, so a reviewer will look at the post
  before others see it (never that it was rejected).
- `limitedWarning.body` must say that a reviewer limited this post, that it may be incomplete or risky, and that the
  reader should check it against the manual or a professional before doing anything.

## Rules for the text

1. Reasons say what was found and what to change, never blame and never guess intent ("The post tells readers to
   remove the protective earth. Remove that step and explain how to keep the earth connected." not "You posted
   dangerous content."). Each reason in `reasons.*` is the general text; the AI's own quote and explanation are
   shown separately, labelled as the automatic check's words (`author.aiSaid`).
2. Never say a post is "safe" or "approved by Sanad" when published: published means "now visible to others".
3. Examples in help text read like a real person (MISTAKES 21, 28): a reason placeholder for reviewers is like "The
   photo shows the car's number plate" / "تظهر لوحة السيارة في الصورة".
4. No links anywhere in these files (MISTAKES 22, 27). The rules page link is made by the app.
5. The reader is an adult: never "ask an adult" (MISTAKES 29). Keep safety wording strict.
6. Mistakes check: fill the run log's "## Mistakes check" with one row for every item of `MISTAKES-TO-AVOID.md` by id
   (`avoided` with the file that shows it, or `n/a` with why this content run cannot make that mistake). A missing or
   vague row fails the pull request.

## The skeleton (`messages/en/moderation.json`; `messages/ar/moderation.json` has the same keys)

```json
{
  "status": {
    "checking": "Shown to the author right after sending: being checked",
    "waiting": "Waiting for a reviewer",
    "published": "Published",
    "limited": "Shown with a warning",
    "rejected": "Not published",
    "removed": "Removed",
    "held": "Hidden while a reviewer looks at reports",
    "checkingNote": "One sentence to the author: the post is checked automatically before others can see it; usually takes a minute",
    "waitingNote": "One sentence to the author: a reviewer will look at it before others can see it",
    "heldNote": "One sentence to the author: several people reported it, so it is hidden until a reviewer looks at it"
  },
  "author": {
    "reasonTitle": "Heading above the reason: Why it was not published",
    "aiSaid": "Label above the AI's quote and explanation: What the automatic check found",
    "suggestion": "Label above the AI's suggestion: How to correct it",
    "edit": "Button: Correct the post",
    "editComment": "Button: Correct the comment",
    "editSaved": "Your correction was sent and is being checked",
    "requestReview": "Button: Ask a reviewer",
    "requestReviewHelp": "One sentence: you can ask once for a person to look at this decision",
    "reviewRequested": "A reviewer will look at it",
    "reviewAlreadyRequested": "You already asked a reviewer to look at this"
  },
  "reasons": {
    "dangerous_advice": "Advice that could hurt someone or damage property; remove or correct the unsafe step",
    "wrong_technical": "A technical detail looks wrong; check it against the manual and correct it",
    "abuse": "Rude or hurtful words aimed at someone",
    "sexual": "Sexual content is not allowed",
    "violence": "Violent content is not allowed",
    "spam": "Advertising or repeated posts",
    "private_data": "Shows private details (faces, number plates, addresses, documents)",
    "off_topic": "Not about fixing, making or growing things",
    "illegal": "Something against the law",
    "professional_only": "Work for a licensed professional; it cannot be shared as instructions",
    "high_risk": "High-risk work; a reviewer checks it before others see it",
    "contact_details": "Contains a phone number or e-mail address; remove it",
    "link": "Contains a link; links are not allowed in posts and comments",
    "repeated": "The same text was sent again",
    "banned_words": "Contains insulting words",
    "ai_unavailable": "FIXED meaning, see Fixed wording",
    "reports": "Several people reported it",
    "reviewer": "Decided by a reviewer"
  },
  "limitedWarning": {
    "title": "Heading of the warning above a limited post",
    "body": "FIXED meaning, see Fixed wording"
  },
  "heldNotice": {
    "post": "Shown to the author: hidden while a reviewer looks at reports",
    "lesson": "Shown to learners instead of a held lesson: this lesson is being checked after reports and will be back soon",
    "lessonReviewer": "Shown to reviewers above a held lesson: hidden from learners after reports; decide in the queue",
    "fix": "Shown on a held shared fix: being checked after reports, not offered to others meanwhile"
  },
  "notices": {
    "title": "Heading of the notices box on the community page: Messages from reviewers",
    "warning": "A reviewer sent you a warning: {reason}",
    "suspension": "Your sharing is paused until {until}. Reason: {reason}",
    "decision": "A reviewer decided on \"{title}\": {reason}",
    "dismiss": "Button: Got it"
  },
  "errors": {
    "sharingSuspended": "You cannot share or comment until {until}",
    "alreadyReported": "You already reported this",
    "ownContent": "You cannot decide on your own post",
    "alreadyDecided": "Another reviewer already decided on this; the list was updated",
    "reasonRequired": "Write the reason ({min} to {max} characters)",
    "rulesRequired": "Accept the community rules to share or comment",
    "editNotAllowed": "This can no longer be edited",
    "verifyChecks": "Tick all four checks to mark it as reviewed",
    "verifyNotAllowed": "Only published project posts by others can be marked as reviewed",
    "generic": "Something went wrong; try again"
  },
  "rules": {
    "linkLabel": "Link text to the rules page: Community rules",
    "promptTitle": "Heading of the prompt before the first post or comment: Before you share",
    "promptBody": "One or two sentences: read the community rules; posts are checked before others see them",
    "accept": "Button: I accept",
    "accepted": "Shown on the rules page once accepted: You accepted these rules",
    "readFull": "Link text: Read the rules"
  },
  "queue": {
    "title": "Page title: Moderation",
    "description": "One sentence for reviewers: items waiting for a decision, newest first",
    "openQueue": "Link on the community page header for reviewers: Moderation queue",
    "filters": {
      "allTypes": "All",
      "posts": "Posts",
      "comments": "Comments",
      "lessons": "Lessons",
      "fixes": "Shared fixes",
      "allReasons": "Any reason",
      "reported": "Reported",
      "aiFlagged": "Flagged by AI",
      "rulesFlagged": "Flagged by rules",
      "requested": "Review asked"
    },
    "empty": "Nothing waiting",
    "loadMore": "Button: Show more",
    "author": "By {handle}",
    "version": "Version {count}",
    "evidence": "Heading: What was found",
    "rulesHits": "Heading: Rule findings",
    "aiHints": "Heading: AI findings",
    "aiHintsNote": "One sentence: AI findings are hints and can be wrong; decide from the content",
    "severity": "Severity {count} of 3",
    "technicalIssue": "Heading of one technical issue: Possible technical error",
    "confidence": "Label: How sure the check is",
    "reports": "{count, plural, =0 {No reports} one {# report} other {# reports}}",
    "reviewRequested": "The author asked for a review",
    "reasonLabel": "Label of the reason field: Reason (the author sees it)",
    "reasonPlaceholder": "Realistic example reason, see Rules for the text, item 3",
    "confirm": "Button: Confirm",
    "cancel": "Button: Cancel",
    "done": "Shown after a decision: Done",
    "onlyLimit": "One sentence: work for a licensed professional can only be limited, turned down or removed",
    "ownItem": "One sentence: this is your own post, another reviewer decides",
    "actions": {
      "publish": "Publish",
      "limit": "Limit",
      "reject": "Do not publish",
      "remove": "Remove",
      "warn": "Warn the user",
      "suspend": "Pause sharing",
      "suspendDays": "{days, plural, one {# day} other {# days}}",
      "dismiss": "Dismiss reports",
      "release": "Show again",
      "keepHeld": "Keep hidden"
    }
  },
  "verify": {
    "button": "Button for reviewers: Mark as reviewed",
    "title": "Heading of the checklist: Check before marking",
    "checks": {
      "causeFitsSymptoms": "The cause fits the symptoms",
      "stepsSafeComplete": "The steps are safe and complete",
      "partsFit": "The parts fit the item",
      "valuesSourced": "Values and specifications have a source"
    },
    "confirm": "Button: Mark as reviewed",
    "remove": "Button: Remove the mark",
    "badge": "FIXED, see Fixed wording",
    "badgeHelp": "One sentence: a reviewer checked this exact version; it is still community experience, not manufacturer information",
    "removedOnEdit": "Shown to the author when editing a reviewed post: editing removes the reviewed mark"
  }
}
```

## The community rules page (`content/safety/community-policy.en.json`; the Arabic file has the same shape and ids)

```json
{
  "version": 1,
  "title": "Community rules",
  "intro": "Two or three sentences: what the community is for and that posts are checked before others see them",
  "sections": [
    { "id": "safety", "heading": "...", "points": ["...", "..."] },
    { "id": "accuracy", "heading": "...", "points": ["..."] },
    { "id": "respect", "heading": "...", "points": ["..."] },
    { "id": "privacy", "heading": "...", "points": ["..."] },
    { "id": "spam", "heading": "...", "points": ["..."] },
    { "id": "professional", "heading": "...", "points": ["..."] },
    { "id": "checks", "heading": "...", "points": ["..."] },
    { "id": "reports", "heading": "...", "points": ["..."] },
    { "id": "decisions", "heading": "...", "points": ["..."] },
    { "id": "verified", "heading": "...", "points": ["..."] }
  ]
}
```

- Keep `version` at 1 and the ten ids in this order. Two to five short points per section, the same number in both
  languages. Each point is one plain sentence.
- `safety`: keep safety steps (switch off, isolate, ventilate, use the right protection), never tell anyone to skip
  or bypass them; the examples of point 7 above. `accuracy`: say what you did and what happened, give the source of
  values, say when something did not work. `respect`: no insults, no mocking beginners. `privacy`: no faces, number
  plates, addresses, documents, phone numbers or e-mail addresses, of you or anyone else. `spam`: no advertising,
  links or the same post again. `professional`: gas lines, mains wiring at the board, brakes and steering repairs
  that need a licensed professional are shared as experience, never as instructions. `checks`, `reports`,
  `decisions`, `verified`: points 1 to 6 of "What the app really does", in plain words.

## Community sentences to reword (`messages/{en,ar}/community.json`, values only)

They still say an administrator publishes every post. Rewrite each in the same spirit, honest to points 1 to 3:
`feed.description`, `status.pendingNote`, `share.intro`, `share.submit` (button, e.g. "Send for checking"),
`share.submitted`, `report.sent`, `guidelines.items.notVerified` (posts are checked for safety, but values are not
verified unless marked "Reviewed by an expert"; check them against your manual). Keep `post.notVerified` and
`share.photoReminder` exactly as they are. Add `report.reasons.copyright` ("Someone else's work or photos" / Arabic)
next to the other reasons.

## Done when

- `moderation.json` in both languages has exactly the skeleton's keys and placeholders, real text everywhere, Arabic
  faithful to English.
- Both policy files have the shape, ids and matching point counts.
- In `community.json` only the listed values changed and only the one key was added, in both languages.
- `bash scripts/agent-quick-check.sh content` passes.
- The run log lists the six files, and its "## Mistakes check" answers every item.
