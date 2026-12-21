# Content brief: Community, sharing projects and tips (task 25)

Written by Opus on 21 Dec 2026 for the content lane (`.agents/REMOTE-AGENT.md`, "Content lane"). DeepSeek writes the
code of task 25 at the same time, on GitHub. You write the words people read on the community screens, in English
and Arabic. Read this whole file, the task's `BRIEF.md` (for what the screens do) and every item of
`projects/sanad/MISTAKES-TO-AVOID.md` before you write.

## Files

- `messages/en/community.json`
- `messages/ar/community.json`

Nothing else. Do not change code, tests, other message files or layout. If a text can only fit by changing code, say
so in the run log's report and leave the code alone.

## How your text and DeepSeek's code meet (read first)

- Both files must have **exactly the keys of the skeleton below**, nested the same way, no key more, no key less.
  DeepSeek's code uses these keys, and DeepSeek writes plain working text for them so its tests can run. Your text
  replaces DeepSeek's key for key when the Opus review joins the two pieces of work. A missing or renamed key breaks
  the screen; an extra key is never shown.
- Keep every placeholder in braces exactly as the skeleton has it (`{count}`, `{name}`, `{title}`, `{value}`,
  `{page}`, `{pages}`, `{document}`, `{max}`, `{seconds}`, `{megabytes}`, `{handle}`, `{query}`), in both languages. Plural
  messages keep the ICU form `{count, plural, ...}`; Arabic plurals use `=0`, `one`, `two`, `few`, `many`, `other`
  (the unit test `tests/unit/messages.test.ts` checks that both languages have the same keys and placeholders).
- Each value in the skeleton says what the text is for, sometimes with a draft. Write the real text; never leave a
  skeleton note in the file. Keep labels short (buttons 1 to 3 words, tabs 1 to 2 words); help text one or two
  plain sentences.
- Browser tests find text through these same files, so any wording works as long as the key is there.

## Who reads this

An adult fixing their own home, car, garden or farm, in Jordan or nearby, often on a phone, sometimes with dirty
hands. Plain, warm, short. Arabic is natural Modern Standard Arabic as people write it in apps (not word for word
from English), right to left, Arabic-Indic digits are not needed (the app shows numbers itself). Arabic and English
say the same thing.

## Fixed wording (keep word for word)

- `post.notVerified`: "Not verified by Sanad" / "لم يتحقّق منه سند"
- `share.photoReminder`: "I checked my photos: no faces, number plates, addresses or documents can be read." /
  "راجعت صوري: لا تظهر فيها وجوه أو لوحات سيارات أو عناوين أو وثائق يمكن قراءتها."
- `share.neverShared`: must name all of these, in this order: serial numbers, VINs (vehicle identification numbers),
  your location, your original files, manuals, your conversations with the AI expert. Arabic: الأرقام التسلسلية،
  وأرقام هيكل السيارة (VIN)، وموقعك، وملفاتك الأصلية، والأدلة، ومحادثاتك مع الخبير الذكي.
- `profileSetup.privacyNote`: says that the account email and account name are never shown to others.
- `guidelines.items.safety`: says that a post about gas, mains electricity, brakes, steering or work at height must
  keep its safety steps (switch off, isolate, ventilate, use the right protection) and must not tell anyone to skip
  them. Never write "ask an adult": the reader is an adult (MISTAKES item 29).

## Rules for the text

1. Honest about what the app does: posts wait until an administrator publishes them (until automatic checks
   come in a later task); community posts are not checked by Sanad; anyone signed in to this Sanad can follow you;
   "Followers" means people who follow you; blocking hides both people's posts and comments from each other and
   removes follows both ways; links in comments show as plain text. Promise nothing else (no push notifications, no
   private messages, no public internet pages: they do not exist).
2. Visibility words, the same everywhere: Everyone = everyone signed in to this Sanad; Followers = only people who
   follow you; Nobody = only you. Arabic: الجميع، المتابِعون، لا أحد.
3. Error texts say what happened and what to do next, never blame ("Videos can be up to 60 seconds. Cut it shorter
   and try again.").
4. Examples inside help text read like a real person (MISTAKES 21, 28): a placeholder for a tip is something like
   "Wrap thread tape clockwise, the way the fitting tightens, or it unwinds when you screw it in." / "لفّ شريط التفلون
   مع اتجاه عقارب الساعة، أي باتجاه شدّ الوصلة، وإلا انفكّ عند التركيب."
5. No links anywhere in these files (MISTAKES 22, 27): the community screens show none.
6. Mistakes check: fill the run log's "## Mistakes check" with one row for every item of `MISTAKES-TO-AVOID.md` by id
   (`avoided` with the file that shows it, or `n/a` with why this content run cannot make that mistake). A missing or
   vague row fails the pull request.

## The skeleton (`messages/en/community.json`; `messages/ar/community.json` has the same keys)

```json
{
  "feed": {
    "eyebrow": "Small label above the title: Community",
    "title": "Page title, e.g. Learn from people fixing things",
    "description": "One sentence: what people share here and that posts are from users, not checked by Sanad",
    "newPost": "Button: Share something",
    "searchLabel": "Label of the search box",
    "searchPlaceholder": "Placeholder of the search box, a realistic example search",
    "tabs": {
      "newest": "Tab: Newest",
      "following": "Tab: Following",
      "pending": "Tab for administrators: Waiting to publish",
      "activity": "Tab: Activity (new comments and followers)"
    },
    "filterCategory": "Label of the category filter",
    "filterKind": "Label of the kind filter",
    "allCategories": "Option: All fields",
    "allKinds": "Option: All kinds",
    "empty": "No posts yet: one encouraging sentence",
    "emptyFollowing": "Following tab is empty: suggest following people from their posts",
    "emptyPending": "Nothing waiting to publish",
    "emptySearch": "No post matched {query}",
    "loadMore": "Button: Show more",
    "byline": "By {name}",
    "comments": "{count, plural, =0 {No comments} one {# comment} other {# comments}}"
  },
  "kinds": {
    "project": "Project",
    "video": "Short video",
    "tip": "Tip",
    "progress": "Progress update"
  },
  "status": {
    "pending": "Waiting to be published",
    "published": "Published",
    "rejected": "Not published",
    "removed": "Removed",
    "pendingNote": "Shown to the author on their pending post: an administrator checks posts before others can see them"
  },
  "audience": {
    "everyone": "Everyone",
    "followers": "Followers",
    "nobody": "Nobody",
    "everyoneHelp": "Everyone signed in to this Sanad can see it",
    "followersHelp": "Only people who follow you can see it",
    "nobodyHelp": "Only you can see it"
  },
  "post": {
    "notVerified": "FIXED: Not verified by Sanad",
    "like": "Button: Like",
    "unlike": "Button when already liked: Liked",
    "likes": "{count, plural, =0 {No likes yet} one {# like} other {# likes}}",
    "bookmark": "Button: Save",
    "unbookmark": "Button when saved: Saved",
    "follow": "Button: Follow {name}",
    "unfollow": "Button: Following (tap to stop)",
    "copyLink": "Button: Copy link",
    "linkCopied": "Short confirmation: Link copied",
    "linkNote": "Small print: the link opens only for people signed in to this Sanad who may see the post",
    "report": "Button: Report",
    "startSimilar": "Button: Start a project like this",
    "startSimilarHelp": "One sentence: a new project starts with this description, and Sanad still identifies the item and runs its safety checks",
    "addProgress": "Button on the author's own project post: Add a progress update",
    "timelineTitle": "Heading of the project timeline: From start to finish",
    "timelineStart": "Label of the first post in the timeline: Started",
    "delete": "Button: Delete post",
    "deleteConfirm": "Question before deleting: photos and comments go too",
    "deleted": "Confirmation: Post deleted",
    "notFound": "The post does not exist or you cannot see it",
    "sections": {
      "result": "Heading: Result",
      "description": "Heading: What I did",
      "beforePhotos": "Heading: Before",
      "afterPhotos": "Heading: After",
      "steps": "Heading: Steps",
      "tools": "Heading: Tools",
      "materials": "Heading: Parts and materials",
      "problems": "Heading: Problems and how I solved them",
      "notes": "Heading: Notes",
      "product": "Heading: Item",
      "facts": "Heading: Values from the manual",
      "video": "Heading: Video"
    },
    "factLine": "{value} from the manual, page {page} of {pages}",
    "factLineNoPage": "{value} from the manual",
    "factSource": "Small print under a value: {document}",
    "outcome": {
      "solved": "Solved",
      "partly": "Partly solved",
      "not_solved": "Not solved",
      "handed_to_professional": "Handed to a professional",
      "running": "Still working on it"
    },
    "videoDescriptionLabel": "Label: What the video shows (for people who cannot watch it)"
  },
  "admin": {
    "title": "Small heading on a pending post, visible to administrators: Administrator",
    "publish": "Button: Publish",
    "reject": "Button: Do not publish",
    "remove": "Button: Remove",
    "published": "Confirmation: Published",
    "rejected": "Confirmation: Not published",
    "removed": "Confirmation: Removed"
  },
  "comments": {
    "title": "Heading: Comments",
    "label": "Label of the comment box",
    "placeholder": "Realistic example comment, e.g. a question about the size of a part",
    "submit": "Button: Comment",
    "reply": "Button: Reply",
    "replyLabel": "Label of the reply box: Reply to {name}",
    "counter": "{count} of {max} characters",
    "tooLong": "Comments can be up to {max} characters.",
    "empty": "No comments yet",
    "linksNote": "Small print: links show as plain text",
    "delete": "Button: Delete",
    "deleted": "Confirmation: Comment deleted"
  },
  "share": {
    "title": "Page title: Share with the community",
    "intro": "One or two sentences: you choose what others see, the preview shows exactly that, and posts wait until an administrator publishes them",
    "kindLabel": "Label: What do you want to share?",
    "kindHelp": {
      "project": "A project you finished or are working on",
      "video": "A short video, up to 60 seconds",
      "tip": "A short tip from your own work",
      "progress": "An update to a project you shared before"
    },
    "chooseProject": "Label: Which project?",
    "noProjects": "You have no projects yet: start one first",
    "chooseEarlierPost": "Label: Which earlier post does this update?",
    "noEarlierPosts": "You have no project posts to update yet",
    "titleLabel": "Label: Title",
    "titleHelp": "Help: a short title others will understand",
    "tipLabel": "Label: Your tip",
    "tipPlaceholder": "Realistic tip, see rule 4",
    "updateLabel": "Label: What changed since last time?",
    "fieldsTitle": "Heading: Choose what to share",
    "fieldsHelp": "Help: everything is off until you switch it on, except the title and the result",
    "fields": {
      "result": "Result (always shared)",
      "description": "Description",
      "beforePhotos": "Before photos",
      "afterPhotos": "After photos",
      "steps": "Steps",
      "tools": "Tools and materials",
      "problems": "Problems and solutions",
      "notes": "Notes",
      "product": "Item name (make and model)",
      "facts": "Values from the manual (value, page and document title only)"
    },
    "neverSharedTitle": "Heading: Never shared",
    "neverShared": "FIXED LIST, see Fixed wording",
    "audienceTitle": "Heading: Who can see it?",
    "audienceHelp": "Help: choose one; nothing is selected until you choose",
    "previewTitle": "Heading: Preview, exactly what others will see",
    "previewEmpty": "Preview when only title and result are chosen",
    "photoReminder": "FIXED: I checked my photos ...",
    "photoReminderNeeded": "Error: tick the photo check before sharing photos",
    "audienceNeeded": "Error: choose who can see it",
    "submit": "Button: Send for publishing",
    "submitted": "Confirmation: sent; others can see it once an administrator publishes it",
    "dailyLimit": "Error: you can share up to 10 posts a day; try again tomorrow",
    "video": {
      "label": "Label: Video file",
      "help": "Help: MP4 or WebM, up to {seconds} seconds and {megabytes} MB; it never plays sound by itself",
      "descriptionLabel": "Label: What the video shows",
      "descriptionHelp": "Help: needed, so people who cannot watch it can follow",
      "descriptionNeeded": "Error: describe what the video shows",
      "tooLong": "Error: videos can be up to {seconds} seconds",
      "tooBig": "Error: videos can be up to {megabytes} MB",
      "wrongType": "Error: only MP4 or WebM",
      "unknownLength": "Error: Sanad could not read how long the video is; save it again as MP4 and retry",
      "posterNeeded": "Error: the video needs a still picture; pick the file again"
    }
  },
  "profileSetup": {
    "title": "Heading: Your community profile",
    "intro": "One sentence: shown when you first share, comment or follow",
    "handleLabel": "Label: Handle",
    "handleHelp": "Help: 3 to 20 characters: small English letters, numbers and dashes; it shows as @{handle}",
    "handleTaken": "Error: that handle is taken",
    "handleReserved": "Error: that handle is kept for Sanad",
    "handleInvalid": "Error: rule of handleHelp, said as a fix",
    "displayNameLabel": "Label: Display name",
    "displayNameHelp": "Help: any name you like; it does not have to be your real name",
    "bioLabel": "Label: About you (optional)",
    "bioPlaceholder": "Realistic example, e.g. a hobby mechanic and what they fix",
    "visibilityLabel": "Label: Who can see your profile and posts?",
    "privacyNote": "FIXED meaning: email and account name never shown",
    "save": "Button: Save profile",
    "saved": "Confirmation: Profile saved"
  },
  "profile": {
    "handle": "@{handle}",
    "followers": "{count, plural, =0 {No followers} one {# follower} other {# followers}}",
    "portfolioTitle": "Heading: Projects",
    "skillsTitle": "Heading: Skills",
    "noPosts": "No published posts yet",
    "hidden": "This profile is not visible to you",
    "edit": "Button: Edit profile",
    "block": "Button: Block",
    "unblock": "Button: Unblock",
    "blockConfirm": "Question before blocking {name}: you will not see each other's posts or comments, and follows end",
    "blocked": "Confirmation: {name} is blocked",
    "unblocked": "Confirmation: {name} is unblocked",
    "followLimit": "Error: you can follow up to 200 people"
  },
  "report": {
    "title": "Heading: Report this",
    "reasonLabel": "Label: What is wrong?",
    "reasons": {
      "unsafe": "Unsafe advice",
      "wrong": "Wrong information",
      "privacy": "Shows private details",
      "rude": "Rude or hurtful",
      "spam": "Advertising or spam",
      "other": "Something else"
    },
    "detailsLabel": "Label: Tell us more (optional)",
    "submit": "Button: Send report",
    "sent": "Confirmation: thanks, an administrator will look at it"
  },
  "activity": {
    "title": "Heading: Activity",
    "empty": "Nothing new",
    "newComment": "{name} commented on {title}",
    "newReply": "{name} replied to your comment on {title}",
    "newFollower": "{name} started following you",
    "badge": "{count, plural, one {# new} other {# new}}"
  },
  "limits": {
    "commentsPerDay": "Error: you can write up to 60 comments a day; try again tomorrow",
    "rateLimited": "Error: too many tries; wait a little and try again"
  },
  "errors": {
    "generic": "Error: something went wrong; try again",
    "notAllowed": "Error: you cannot do that",
    "blocked": "Error: you cannot interact with this person"
  },
  "saved": {
    "postsTitle": "Heading on the Saved page: Saved posts",
    "postsEmpty": "Posts you save appear here"
  },
  "home": {
    "title": "Heading of the home screen card: From the community",
    "seeAll": "Link text: See all"
  },
  "guidelines": {
    "title": "Heading: Before you share",
    "items": {
      "own": "Share your own work and your own photos",
      "safety": "FIXED meaning, see Fixed wording",
      "kind": "Be kind; people are learning",
      "notVerified": "Posts are from users and not checked by Sanad; check values against your manual"
    }
  }
}
```

## Done when

- Both files have exactly these keys and placeholders, real text everywhere, Arabic faithful to English.
- `bash scripts/agent-quick-check.sh content` passes.
- The run log lists both files, and its "## Mistakes check" answers every item.
