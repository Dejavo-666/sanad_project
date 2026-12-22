# Content brief: The user guide in English and Arabic (task 28)

Written by Opus on 22 Dec 2026 for the content lane (`.agents/REMOTE-AGENT.md`, "Content lane"). **Start only when task
27-studio-plans is merged into main,** because the guide describes its screens. Two DeepSeek builders write the code of
task 28 at the same time; the second one builds what your guide says about starting, backup, restore and doctor, with
the names and commands fixed below, and leaves placeholders where your two files go. You write the guide a new user follows, in English and Arabic. Read this whole file, the task's
`BRIEF.md` (with its "Builder notes") and every item of `projects/sanad/MISTAKES-TO-AVOID.md` before you write.

## Files

- `docs/GUIDE.en.md` (new)
- `docs/GUIDE.ar.md` (new)

Both paths are under `projects/sanad/product/`. Nothing else. Do not change code, tests, messages or `README.md`. If the
app does something that is hard to explain, say so in the run log's report and leave the code alone.

## How your guide and DeepSeek's code meet (read first)

- A test checks that both files have the same headings, in the same order, at the same level, as the outline below,
  and that every file, folder and command you name exists. The review then follows the guide **word for word** as a
  new user; every button and screen name has to be exactly what the app shows.
- So take every name of a button, tab or page from the app's own message files: `messages/en/*.json` for the English guide,
  `messages/ar/*.json` for the Arabic one. Write names in **bold**. Never translate a name yourself.
- For each task in the guide, open the page and its component under `src/` to see the real order of the steps. If you
  are not sure that something is there, leave it out and write it in the run log.

## Who reads this

An adult who is not a programmer, with Windows, a phone perhaps, and something to repair, build or learn. They may
never have used an AI app. Plain, warm, short sentences; one action in each step; numbered steps. Arabic is natural
Modern Standard Arabic as good manuals write it, not word for word from English; both languages say the same.

## What is true (be honest; promise nothing else)

1. Sanad runs on this one computer and opens in the browser at `http://localhost:3000`. Other devices at home cannot open it in
   this version. It needs the internet for AI answers and for finding manuals. It has **no offline mode**.
2. Node.js version 24 (LTS) from https://nodejs.org has to be installed once. That is the only link in the guide.
3. `start-sanad.cmd`: a double-click starts Sanad. The first time it downloads what it needs and prepares the app, which takes
   some minutes; later it starts quickly. The browser opens by itself. To stop: close the black window or press
   Ctrl+C in it. A second double-click only opens the browser. Its lines are in English.
4. The AI needs the owner's own Google Gemini key in the file `.env` (the line `GEMINI_API_KEY=`). It costs money on the owner's Google
   account; Sanad stops at a daily limit (`AI_DAILY_BUDGET_USD`, 1 US dollar unless changed). Without a key, lessons,
   projects, saved guides, records and safety information work, and AI functions say what is missing. Do not explain
   Google's pages or prices: they change.
5. Commands, typed in a terminal in Sanad's folder, with Sanad closed: `npm run backup` (makes a dated folder in `backups`),
   `npm run restore -- <folder>` (checks the backup first, keeps the old data under another name), `npm run doctor` (looks for problems and says what to do).
   A backup holds private data in readable form and does not hold `.env`: keep it in a safe place, on another disk.
6. AI answers can be wrong. Sanad shows where a value comes from and says when it does not know. The product's own
   manual and a professional come first.
7. Everything is private until the person shares it. Shared posts are checked before others see them.
8. Plans have limits but there is **no payment** in this version. Lessons, safety information, emergency help and guides already made are never
   limited. Do not write any plan's numbers: say where to see them.
9. Sanad sends no email. A forgotten password is set again on this computer by whoever runs Sanad, with
   `npx tsx scripts/reset-password.ts` (read that file and describe only what it does).
10. Sanad is for adults (18+).

## Fixed wording (keep word for word, at the top of "Before you begin" and again under "Danger")

- EN: "If there is danger now, such as a gas smell, fire, electric shock or an injury, stop, move to safety and call your
  local emergency number. Do not wait for an answer from the app."
- AR: "إذا كان هناك خطر الآن، مثل رائحة غاز أو حريق أو صعقة كهربائية أو إصابة، فتوقّف وابتعد إلى مكان آمن واتصل برقم
  الطوارئ في بلدك. لا تنتظر جوابًا من التطبيق."

Never write an emergency number yourself: the app shows the right ones for the person's country.

## Outline (the headings of the English guide; the Arabic one has the same headings translated)

```
# Sanad: user guide
## Before you begin
### What Sanad does and what it does not do
### What you need
## Start and stop Sanad
### The first start
### Every day
### If it does not start
## Your account
### Create an account
### Language, country and Arabic font
### If you forgot your password
## Repair something
### Describe the problem or take a photo
### Confirm the product
### Find or add the manual
### Read the guide and start
### Work step by step
### Ask for help while you work
### Finish and save the record
## Build or water something
### Plan irrigation for a garden or field
## Learn
### Choose a field and a lesson
### Practical tasks and your skills
## Danger
### When Sanad stops you
### Emergency help
## Share with others
### Share a finished project
### Report something
## Plans and groups
### See your limits
### Invite people to a group
## Your data
### Make a backup
### Restore a backup
### Download or delete your data
## If you run Sanad for others
### Make somebody an administrator or reviewer
### Review posts and content
### AI cost
## Problems and answers
```

- "Problems and answers" has 8 to 12 real ones, in the words of the person who has them: "The browser says the page cannot
  be reached.", "The microphone does not work.", "It says today's AI limit is reached." Each answer says what to do first.
- About 2,000 to 3,000 words in each language. No pictures: they would be out of date soon.
- Use one example all the way through "Repair something": a washing machine that does not drain ("My washing machine is full of
  water and does not empty"). Do not write repair instructions into the guide; show where Sanad gives them.

## Rules for the text

1. Every step can be done exactly as written, from the screen the step before ended on. Say what one sees after it.
2. No promise about time, cost, accuracy or safety. Never "guaranteed", "always right" or "easy".
3. Commands, file names and addresses stay in Latin letters in both languages, in code format, each on its own line
   where it is to be typed, so that Arabic lines are not broken.
4. No email address, name of a real person, computer name or key, not even as an example.
5. The reader is an adult (MISTAKES 29). Keep safety wording strict.
6. Mistakes check: fill the run log's "## Mistakes check" with one row for every item of `MISTAKES-TO-AVOID.md` by id
   (`avoided` with the place that shows it, or `n/a` with why). A missing or vague row fails the pull request.

## Done when

- `bash scripts/agent-quick-check.sh content` passes.
- Both files have every heading of the outline, in the same order and level.
- Every bold name was found in the message file of that language; the run log lists names you could not find.
- You read the Arabic once more on its own, as a reader would.
- The run log has the full Mistakes check, and `Files changed` lists only the two files.
