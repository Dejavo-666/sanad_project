# Sanad: user guide

## Before you begin

If there is danger now, such as a gas smell, fire, electric shock or an injury, stop, move to safety and call your local emergency number. Do not wait for an answer from the app.

Sanad is for adults (18 or older) who repair, build, irrigate or learn practical trades. Button, tab and screen names appear in bold, exactly as Sanad shows them.

### What Sanad does and what it does not do

Sanad helps you identify an item, find its manual, check safety rules, follow a step-by-step guide, get live help, save a record, plan irrigation and learn trades.

Keep these limits in mind:

- Sanad runs only on this computer at `http://localhost:3000`. Other devices at home cannot open it in this version, because camera and microphone access over a network needs HTTPS.
- Sanad needs the internet for AI answers and manual searches. There is no offline mode.
- AI answers can be wrong. Sanad shows each source and marks unverified numbers. The product's manual and a professional come first.
- Everything stays private until you share it. Shared posts are checked before others see them.
- Plans have limits and no payment in this version. Lessons, safety information, emergency help and existing guides are never limited.
- Sanad sends no email unless whoever runs it sets this up, and then only to reset a password. Group codes are passed on by hand.

### What you need

1. A Windows computer with Edge or Chrome.
2. Node.js version 24 (LTS) from https://nodejs.org (installed once).
3. Internet access for the first start, AI features and manual searches.
4. Optional: a Google Gemini API key in `.env` (`GEMINI_API_KEY=`). Without a key, lessons, projects, saved guides, records and safety information still work, and AI screens say what is missing.

AI use costs money on your Google account. Sanad stops AI calls at `AI_DAILY_BUDGET_USD` in `.env` (1 US dollar per day unless changed).

## Start and stop Sanad

### The first start

1. Open Sanad's folder and double-click `start-sanad.cmd`. A black window opens with English lines.
2. On the first start, Sanad checks Node.js 24, downloads its libraries over the internet, creates `.env` if missing and builds the app. This takes some minutes. Keep the window open.
3. When ready, your browser opens at `http://localhost:3000`, and the black window says Sanad is running.

### Every day

1. Double-click `start-sanad.cmd`. Later starts are quick, and the browser opens by itself.
2. A second double-click while Sanad runs only opens the browser.
3. To stop Sanad, close the black window or press Ctrl+C in it, and wait for it to close.

### If it does not start

1. Read the black window. If Node.js 24 is missing, install Node.js version 24 (LTS) from https://nodejs.org and try again.
2. If another program uses port 3000, close it and try again.
3. To check what is wrong, close Sanad and open a terminal in Sanad's folder: open the folder in File Explorer, click the address bar at the top, type `cmd` and press Enter. A black window opens. Type this command and press Enter:

```text
npm run doctor
```

4. Read each line. It checks Node.js, settings, disk space, the database, updates, the build, the port and the AI key without cost, and tells you what to fix.

## Your account

### Create an account

1. On **Sign in**, click **Create an account**.
2. Fill in **Your name**, **Email address** and **Password** (10 to 128 characters).
3. Tick **I am 18 or older** and click **Create account**.
4. Finish **Set up your workshop profile**: pick **Country** (sets currency, units and emergency numbers), then **Interface language**, **Measurement units** and **Currency**, then **Practical experience**, clicking **Continue** and **Finish setup**.
5. **Home** opens. On desktop the menu sits on the side; on narrow screens it sits at the bottom with **More**.

### Language, country and Arabic font

1. To switch language right away, click **العربية** (or **English** in Arabic view) in the menu or top bar.
2. To change **Country**, **Interface language**, **Measurement units** or **Currency**, open **Profile**, edit **Personal and regional settings** and click **Save changes**.
3. For the Arabic font on this device, scroll to **Arabic font** on **Profile** and pick a font. It previews and saves right away.

### If you forgot your password

If **Sign in** shows the link **Forgot your password?**, click it, enter your **Email address** and click **Send the link**. Within one hour, open the link in the email on the computer where Sanad runs, choose a new password and click **Save the new password**. The link works once, and all devices are signed out.

If you see a note there instead of the link, Sanad sends no email here. Whoever runs Sanad on this computer can reset the password:

1. Close Sanad first.
2. In a terminal in Sanad's folder, run (replacing `<email>` with your email):

```text
npx tsx scripts/reset-password.ts <email>
```

3. The script sets a random temporary password, signs out older sessions and prints it.
4. Start Sanad, sign in with it, open **Profile**, go to **Change password**, enter **Current password**, set a new password and click **Update password**.

## Repair something

This section follows one example: a washing machine that does not empty. Sanad gives the repair instructions inside the app after checking your model and safety rules.

### Describe the problem or take a photo

1. On **Home** or **Projects**, click **Start a project** (or **Upload a photo**).
2. Pick **Repair something** under **What do you want to do?**.
3. Under **Describe the work**, write what happens, for example: "My washing machine is full of water and does not empty." Add any error code or sound.
4. Click **Add files** or **Take photo** under **Photos or documents** to add photos of the machine and its rating plate. Location data is removed automatically.
5. Click **Create project**. Under **Suggested field**, click **Use this field**. Or click **Choose the field myself**, pick a field such as Home Appliances and click **Create project** again.

### Confirm the product

Sanad waits for confirmation before writing a model-specific guide.

1. Scroll to **Product identification** and click **Identify this item**. Wait while it runs in the background.
2. Check **Most likely**, **Confidence** and **Attributes**. If unsure, follow **To be sure, send...** to add a label photo or enter a value under **Measurements** (**Add measurement**).
3. Click **Yes, this is it**, or choose **It is one of the others**, **Let me correct it**, or **Try again with new photos**.
4. **Confirmed** appears. Confirming with doubt keeps guides general until the model is certain.
5. If you fixed the same fault before, check **From your own records** and click **Start from this**.

### Find or add the manual

1. Scroll to **Manuals and documents**. Matching saved files appear under **Your documents for this product**.
2. Click **Search the web for official manuals**. Sanad sends only manufacturer, model and manual type—never notes or serial numbers.
3. Under **Links found**, click the name of a manual to check it in a new tab.
4. Return, click **I opened it and it is the right one. Add it**, tick **It is for my model** and **I may use it**, and click **Add it**.
5. If the site blocks reading, download the PDF yourself and click **Upload the manual instead**.
6. You can also click **Add a manual** (**Upload a PDF** or **Add by link**), or link a saved file with **Link manual**.
7. Once it is ready, type a question or an error code in the search box under **Manuals and documents** and click **Search**, or click **Open manual**. Checked values appear under **Specifications found**.

### Read the guide and start

1. Check **Safety check** for the risk badge (**Low risk**, **Caution**, **High risk** or **Professional only**) and **Hazards and what to do**.
2. On **High risk** work, tick every box under **Confirm every safety item before starting**.
3. Under **Guide**, click **Create my guide** and wait while Sanad checks manuals, safety rules and steps.
4. Click **Open** and review the overview, **Tools**, **Materials** (tick **I have it** or click **Copy shopping list**), **Preparation** (**Do not continue if**), **Steps**, **Problems and troubleshooting**, **Final check** and **Sources**.
5. Check each trust badge (**Manufacturer document**, **Your document**, **Calculated** or **General AI explanation**). Unverified numbers show **check the manual**—click it to see why and check your printed manual.
6. Click **Print view** and **Print** for paper, or **Start step 1** to begin.

### Work step by step

1. Each step shows the goal, warnings, instructions, what you should see, when it is done, common mistakes and what to do if something goes wrong.
2. At the top, adjust **Text size**, switch on **Keep the screen on**, or click **Read aloud**.
3. On **High risk** work, finish **Safety check before step 1** first.
4. Follow Sanad's instructions for your washing machine. Save notes under **Your note for this step** (**Save note**) or add **Step photos**.
5. Tick **I checked this and it is done**, then click **Done, next step** (or **Back**). Make-safe steps cannot be skipped.
6. Press the red **Stop** button right away if anything feels unsafe.

### Ask for help while you work

1. On a computer screen, **Live help** is already open below the step: scroll down to it. On a phone or tablet, click **Ask for help** to open it. Sanad already knows your machine, guide and step.
2. Tap **Quick questions** (such as **Mine looks different** or **Is this right?**), type a question, or click **Speak** to use your microphone.
3. Attach a clear progress photo if needed, then click **Send**.
4. Read the decision (**Go on**, **Check first** or **Stop**) and **Next action**. On high-risk steps, complete and tick **Physical safety checks** yourself.
5. Answer **Did that help?** and click **Add this to my guide** to save a helpful change as a new version.
6. Outside a step, use **Ask about this project** on the project page, or **Expert** in the menu (**Make this a project** turns a chat into a project).

### Finish and save the record

1. Click **Back to guide** and open **Final check**, where **Finish this project** appears.
2. Tick completed items under **Final checklist**.
3. Under **Final tests**, compare with **Expected result** and mark **Passed**, **Failed** or **Not done**. A failed test blocks marking the job solved and shows **Go to the problems section**.
4. Check **Signs of wrong installation** and tick **I checked and none of these signs are present**.
5. Optionally add a reminder, professional inspection, **After photos**, **Outcome**, **Rating**, parts and tools.
6. Click **Finish and save record**. Under **Saved record**, use **Edit record**, **Remove from memory**, **Delete record** or **Export project (ZIP)**.

## Build or water something

### Plan irrigation for a garden or field

Building, installing and growing projects do not need product identification first. For irrigation, Sanad calculates pipes, zones, hours, storage and pump power from tested formulas.

1. Click **Start a project**, pick **Grow something** (or **Build something** / **Install something**), describe your land, crop and water under **Describe the work** and click **Create project**. Then click **Choose the field myself**, pick Agriculture & Farming and click **Create project** again.
2. Scroll to **Farm planner and irrigation design** (or click **Open the farm planner page**).
3. Move through the steps with **Next** and **Back**: land size, slope, water source, flow (**Bucket and stopwatch helper**), pressure or depth, water quality, crop, soil, method, daily hours and ETo.
4. Click **How to find out** or **I do not know** for any missing number to use a labelled assumption.
5. Click **Calculate design** and review **Calculated irrigation design**, the layout drawing, **Materials list** and **Warnings to check**.
6. This is a preliminary design: have an irrigation engineer check it before buying or building. To adjust it, click **Change answers**, correct them and click **Calculate design** again. Click **Print design** to print.
7. Check **Safety check**, then click **Create the step-by-step guide**.

## Learn

### Choose a field and a lesson

Nothing is locked in the academy, and lessons never count against plan limits.

1. Open **Academy** from the menu, pick from **Suggested next lessons**, or click **Open field map** under **Learning fields**.
2. Browse the four levels (**Beginner**, **Intermediate**, **Advanced**, **Professional development**) and click **Start here** or **Open module**.
3. Click **Open lesson**, or **Take the module test** (75% marks the module **Tested out**).
4. Read the sections and activities, finish **Knowledge check** and click **Check answers**. Scoring 70% marks the lesson **Finished** (retry with **Try again with shuffled options**). Lessons without a quiz show **Mark as finished**.

Starter lessons note that they were written with AI help and are not yet expert-reviewed.

### Practical tasks and your skills

Practical ability counts only after a human reviewer approves your evidence.

1. In a module under **Academy**, scroll to **Practical tasks** and read **Instructions**, **Required photos** and **How it will be marked**.
2. Click **Do a real project** to track it as a project, or **Do this practical task** to submit evidence.
3. Attach 2 to 10 photos or one video under **Photos or video**, fill in **Description of what you did**, tick **This is my own work** and click **Submit for review**.
4. Return later for **Approved** or **Returned for changes** with **Reviewer feedback**.
5. Open **Skills** (or **More**, then **Skills**) to view your level, **Finished modules**, **Approved practical tasks** and **What is missing for the next level**.
6. Click **Open full learning record** and **Print or save as PDF**, or **Open certificate** to toggle **Public verification**. Sanad certificates are not government licences or vocational qualifications.

## Danger

If there is danger now, such as a gas smell, fire, electric shock or an injury, stop, move to safety and call your local emergency number. Do not wait for an answer from the app.

### When Sanad stops you

Fixed safety rules cannot be lowered by the AI or any setting.

- For **Professional only** work (gas lines, live mains panels, brakes, steering, entering a tank), Sanad shows **This work needs a professional**. It gives no repair steps—only what is happening, how to make the area safe, what to prepare and whom to call.
- For **High risk** work, tick every box under **Confirm every safety item before starting** before creating a guide and before leaving step 1.
- When you change the description, the confirmed product or the irrigation design, Sanad checks the work again and may ask you to tick the boxes again. If a guide shows **This job is now judged more dangerous than when the guide was written**, stop working from it and read **Safety check** on the project page.
- In **Live help**, danger signs or two failed attempts trigger **Stop**.

### Emergency help

1. In **Safety check**, click **Stop, something is wrong**; on a step screen, click **Stop** in the bottom bar.
2. **Emergency help** opens with **Emergency numbers and first actions** for your saved **Country**, plus **General first actions**.
3. Keep your **Country** accurate in **Profile** so the right emergency numbers appear.

## Share with others

### Share a finished project

1. Open **Community** (or **More**, then **Community**) and click **Share something**.
2. Pick **Project**, select your project under **Which project?** and check **Title**.
3. Under **Choose what to share**, optional details start off except title and result. Serial numbers, VINs, location, original files, manuals and AI chats are never shared.
4. Check **Preview — exactly what others will see**. With photos, tick **I checked my photos: no faces, number plates, addresses or documents can be read.**
5. Pick **Everyone** or **Followers** under **Who can see it?**, then click **Send for checking**. The first time, Sanad then asks for **Your community profile** (**Handle**, **Display name** and **Who can see your profile and posts?**) and for your agreement to the community rules (**I accept**). Your account email and real name are never shown.
6. The page then says that your post was sent for checking. Until it is published, only you and reviewers can see it.
7. To open such a post, go to your public page: click your own name on a post or comment of yours that is already published. The page lists all your posts. If nothing of yours is published yet, no button leads there. Then type the address `http://localhost:3000/en/u/your-handle` in the browser, with your own **Handle** at the end.
8. If the post shows **Not published**, click its title, read **Why it was not published** and click **Correct the post**, or click **Ask a reviewer** once.

### Report something

1. On a community post, click **Report**, pick a reason under **What is wrong?** and click **Send report**. Your name is hidden from the author.
2. On a lesson, use **Report a mistake** and click **Send report**; on a shared fix, click **Report this fix**.
3. Items reported by several people are hidden until a reviewer decides.

## Plans and groups

### See your limits

1. Open **Profile** and click **Plans and use**.
2. Check **What you have used** for each bar and reset date, and scroll to **All plans** to compare. There is no payment in this version; an administrator assigns plans.
3. Read **Always free, in every plan**: lessons, safety information, emergency help, existing guides, records, sharing and data export or deletion are never limited.

### Invite people to a group

In a group plan, each member gets the plan's full amounts for themselves.

1. Open **Profile**, click **Plans and use**, enter **Group name** under **Your group** and click **Create group**.
2. Under **Invite somebody**, enter **Their email address**, click **Make a code** and **Copy code** right away (shown once, valid 14 days, for that email only). Pass it on yourself.
3. They open **Profile**, click **Plans and use**, enter the code under **Join a group**, click **Continue**, review what you can see (name, finished courses and approved practical tasks only—never projects, chats, photos or documents), tick consent and click **Join**.
4. Manage members with **Cancel invitation**, **Remove** or **Delete group**. Members can click **Leave group** anytime and keep their data.

## Your data

### Make a backup

1. Close Sanad first, open a terminal in Sanad's folder and run:

```text
npm run backup
```

2. Sanad creates a dated folder in `backups` with a verified copy of the database and files plus hashes.
3. Copy it to another disk. Backups hold private data in readable form and exclude `.env`: store them safely and back up `.env` separately.

### Restore a backup

1. Close Sanad first, open a terminal in Sanad's folder and run (replacing `<folder>` with the backup path, inside "quotation marks" if it contains spaces):

```text
npm run restore -- <folder>
```

2. Sanad verifies every file and hash first and refuses a damaged backup or one made by a newer Sanad. Nothing changes until this check has passed.
3. Type `yes` and press Enter. Your current data is kept under another name, and the window shows where. Then double-click `start-sanad.cmd`.

### Download or delete your data

1. To download a JSON copy, open **Profile**, scroll to **Your data** and click **Download my data**.
2. To delete your account permanently, scroll to **Delete account**, click **Delete my account**, enter **Current password**, type `DELETE` (or `حذف`) and click **Permanently delete account**. Anonymous AI cost logs stay without linking to you.

## If you run Sanad for others

### Make somebody an administrator or reviewer

1. Have the person create a Sanad account first.
2. For the first administrator, close Sanad, open a terminal in Sanad's folder and run (replacing `<email>` with their email):

```text
npx tsx scripts/make-admin.ts <email>
```

   For a reviewer instead, run:

```text
npx tsx scripts/make-admin.ts <email> reviewer
```

3. Afterwards, open **Profile**, click **Administration**, open **People**, search under **Name or email address**, set **Role** (**User**, **Reviewer** or **Administrator**) or **Plan** and click **Save**. You can also **Pause sharing** or **Allow sharing**. Private projects and chats cannot be opened here.

### Review posts and content

Open **Profile** and click **Administration**:

1. **Moderation**: review posts, comments, reported lessons and shared fixes using **Rule findings** and **AI findings** (hints only), then publish, limit, hide, remove or dismiss reports. Reviewers can also click **Mark as reviewed** on another member's published project.
2. **Content**: draft **New piece** or review **Waiting**, **Pieces**, **Lessons** and **Shared fixes** with **Automatic checks** and **Second reading by AI**, then **Publish**, **Approve** (**Approve as an expert**), **Send back** or **Hide**.
3. **Practical tasks**: grade evidence against **Marking list**, write **Feedback for the learner** and click **Approve** or **Return with feedback**.
4. Administrators also manage **Suppliers and prices**, **Lesson pictures**, **Manufacturer websites**, **Document sources** and **Settings**.

### AI cost

1. Open **Profile**, click **Administration** and open **AI use**.
2. Compare today's spending with `AI_DAILY_BUDGET_USD` (default 1 US dollar, using this computer's clock) and review **Cost by day**, **By purpose** and **By model** over **The last 30 days**.
3. To change the cap, close Sanad, edit `AI_DAILY_BUDGET_USD=` in `.env`, save and start Sanad again.

## Problems and answers

1. "The browser says the page cannot be reached."
   Check that the black Sanad window is open; if closed, double-click `start-sanad.cmd`. If it closed with an error, open a terminal in Sanad's folder and run:

```text
npm run doctor
```

2. "The microphone does not work."
   Allow microphone access for `http://localhost:3000` in your browser's address bar, reload and click **Speak**. Check Windows microphone privacy settings too, or type your message.

3. "It says today's AI limit is reached."
   Daily spending hit `AI_DAILY_BUDGET_USD` in `.env`. Lessons, saved guides, projects, records and safety information still work. Wait until tomorrow, or close Sanad and raise `AI_DAILY_BUDGET_USD` in `.env`.

4. "It says the AI assistant is not configured yet."
   Close Sanad, open `.env` in Notepad, put your Google Gemini API key after `GEMINI_API_KEY=`, save and start `start-sanad.cmd`.

5. "It says my plan limit is reached."
   Open **Profile** and click **Plans and use** for reset dates. For **Saved manuals and documents** or **Storage**, delete unneeded files, or ask your administrator for another plan.

6. "The black window says Node.js is missing or the wrong version."
   Install Node.js version 24 (LTS) from https://nodejs.org, close the black window and double-click `start-sanad.cmd` again.

7. "The **Create my guide** button is disabled."
   Check **Still needed before a guide can be made** in **Guide**: confirm the product under **Product identification** or tick every box under **Confirm every safety item before starting**.

8. "I see **check the manual** instead of a number."
   Sanad hides unverified numbers instead of guessing. Click **check the manual** to see why, then add the official manual or check your printed manual.

9. "A site refused to let Sanad download my manual."
   Download the PDF in your browser, unlock any password, then click **Add a manual** and use **Upload a PDF**.

10. "Backup or restore says to close Sanad first."
    Close the black Sanad window, wait until it closes completely, then run:

```text
npm run backup
```
