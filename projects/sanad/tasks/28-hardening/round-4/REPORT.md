# Report: 28-hardening, round 4 (by the reviewer of round 3)

The Opus fixer (or the reviewer) made this fix from the review below.

# Review: 28-hardening, round 3 (lean re-review)

## Result in one sentence
Backup, restore, logs, page headers and the faster start are right and no browser check was lost, but going over the new hourly AI limit now removes a safety stop that the AI had set, and nine sentences in the user guides do not match the app, so the work goes back once.

## Checks I ran
No code was changed in this review. The full checks were not repeated: their logs are still on this machine, were started after commit 7a87f1ba was made, and show what the earlier review says. No source file is newer than them.

| Check | Command | Result |
|---|---|---|
| Types, lint, unit, build, browser | earlier logs on commit 7a87f1ba, read here | types and build clean; lint 0 errors, 17 warnings; unit 3240 passed; browser 200 passed, 61 skipped, no retry |
| The 61 skipped tests | list in that log compared with the config and specs | every one is a written skip by device size; none is quiet, no `.only`, no `fixme` |
| Safety over the hourly limit | throwaway unit test, removed again | **fails**: see required change 1 |
| First start, second start, Ctrl+C, hard stop (kill) | `node scripts/start.ts` with the scripted AI | works; `.env` made; after the hard stop the data opened and sign-in worked |
| `npm run doctor`, `backup`, `restore` | as the guide says | backup while running, damaged backup, "no" and a closed keyboard are each refused; hashes of the present data were the same before and after; a real restore worked, the old password worked, the old data was kept |
| Page headers | `curl` on the running app | `/en/x.js`, `/foo.js`, `/robots.txt`, `/en/icons/x.png` have the page security headers; the API, the manifest and icons are left out by name |
| Log file | search of `server.log` after the first walk-through | no e-mail address, name, description or password found |
| English guide on a wide screen, Arabic guide on phone size | throwaway browser script that takes the names from the guides | see "The guides, step by step" |

Chromium was used, not Edge. This is Linux, not Windows.

## What I found on the five points
1. **AI limits.** Over a limit no more AI calls are made, so a limit cannot be passed. Search, records, manuals and the skills pre-check keep working, with tests. The written safety rules always run. But a level set by the AI is lost: required change 1.
2. **Backup and restore.** Right. The new checks (kind of database, empty backup, disk space, files changing during the copy) come before anything is touched. Every refusal I tried left the present data as it was.
3. **Faster browser tests.** Nothing was lost. The two sweeps over all pages became one, with both checks, in both languages and at all three sizes. Large text is now checked on every page instead of six; it always used phone width. The reduced-motion test now looks at all elements, not the first 500. Seven security tests that do not depend on the size run once. The other changes are waits for the form, own ports and a copied database.
4. **Addresses with a dot, log file, faster opening.** Right. The database files `src/db` were not changed: migrations run as before and the lessons are still written in one transaction. Only unchanged lessons are skipped, and a test proves that a changed one is put right.
5. **Guides.** Most sentences match. Nine do not: required changes 2 to 9.

Every other fix listed by round 2 was found in the code.

## The guides, step by step
Followed in both languages, in order, unless noted: first and later start, stop, doctor; create an account; language, country, font; describe a problem; confirm the product; manuals; read the guide; work step by step; live help; finish the record; irrigation; academy, lesson, quiz; practical task (sent); skills page and learning record; gas example (professional only), brake example (high risk), emergency help; share; plans; create a group, invite, join; backup and restore; download data; delete account (opened, not confirmed); password reset (command only); make an administrator; People, Moderation, Content, Practical tasks, AI use (opened).

Only compared with the code: the link after a failed final test, **Link manual**, **check the manual**, reporting a post or fix, a post that was not published, certificates, grading a task, publishing studio content.

Could not be followed here: the double-click on Windows, File Explorer and Notepad steps, closing the window with the mouse, a real AI key and its cost, a real microphone and camera, downloading a real manual from a website.

## Reviewer fixes
None. Required change 1 concerns a safety rule, which a reviewer may not fix alone, and then everything goes back together.

## Required changes
1. **`src/modules/safety/service.ts`, `assessRisk` (about lines 792 to 860, and where the result is saved): over the hourly limit a safety stop set by the AI disappears.**
   - What is wrong: when the AI is left out, the level becomes the higher of the written rules and "caution", and this replaces the saved result. If the rules found nothing but the AI had said "high" or "professional only", the project falls to "caution".
   - Proved with a test: "professional only" became "caution", and `isSafetyConfirmed` changed from false to true. "High" became "caution" and its safety box was deleted. After that a guide can be made. A person gets there by asking for the assessment again (`POST /api/projects/<id>/risk`) or recalculating an irrigation plan more than 60 times in an hour. Before this fix the request was refused and the level stayed.
   - The same happens when the daily AI budget is used up or an AI call fails (`aiAvailable = false`). That was so before this task, but it is the same place and must be fixed with it.
   - How to fix: when the AI gave no answer (limit, budget, no key, failed call) and the project is saved, read the last saved result with `getRisk` before writing. If it has an `aiLevel` higher than the level now found, keep that level and carry over from it: `aiLevel`, the hazards and reasons with source `ai`, the missing information, and the professional when the rules name none. Keep `aiAvailable: false`. The kept `aiLevel` must be saved again, so that a second or third assessment without the AI does not lose it either. Only a new answer from the AI may lower it. The written rules may still raise it. The ticks of the safety boxes must stay (`syncSafetyChecklist` keeps them when the item keys are the same).
   - Tests, in `tests/unit/ai-over-limit.test.ts` or the safety tests: AI level "high" and "professional only", each for (a) over the limit, (b) a failed AI call, (c) no AI at all, assessed again twice. The level, the hazards, `isSafetyConfirmed` and the safety boxes stay the same. Then a new AI answer "low" does lower it. A project never looked at by the AI still gets "caution". Requesting a guide for the "professional only" project after going over the limit must be judged by the same level as before.
   - `docs/SECURITY.md`, the limits list: add that a higher level the AI gave earlier stays until the AI answers again.
2. **Both guides, line 97 (Describe the problem, step 5):** the form shows no list of fields. It appears only after **Create project** and **Choose the field myself**. Write:
   - EN: `5. Click **Create project**. Under **Suggested field**, click **Use this field**. Or click **Choose the field myself**, pick a field such as Home Appliances and click **Create project** again.`
   - AR: `5. انقر **إنشاء المشروع**. تحت **المجال المقترح** انقر **استخدم هذا المجال**، أو انقر **سأختار المجال بنفسي** واختر مجالًا مثل «الأجهزة المنزلية» ثم انقر **إنشاء المشروع** مرة أخرى.`
3. **Both guides, line 161 (Plan irrigation, step 1):** the same mistake. End the sentence so:
   - EN: `... describe your land, crop and water under **Describe the work** and click **Create project**. Then click **Choose the field myself**, pick Agriculture & Farming and click **Create project** again.`
   - AR: `... وصف الأرض والمحصول والماء في **صف العمل** ثم انقر **إنشاء المشروع**. بعد ذلك انقر **سأختار المجال بنفسي** واختر «الزراعة وإدارة المزارع» وانقر **إنشاء المشروع** مرة أخرى.`
4. **Both guides, line 113 (manual, step 3):** there is no **Open link** button; the name of the manual is the link. Write:
   - EN: `3. Under **Links found**, click the name of a manual to check it in a new tab.`
   - AR: `3. تحت **الروابط التي وُجدت** انقر اسم الدليل لفتحه في تبويب جديد والتأكّد منه.`
5. **Both guides, line 117 (manual, step 7):** no screen shows **Search inside manuals**. The first sentence becomes:
   - EN: `7. Once it is ready, type a question or an error code in the search box under **Manuals and documents** and click **Search**, or click **Open manual**.`
   - AR: `7. بعد الجاهزية اكتب سؤالًا أو رمز خطأ في مربع البحث تحت **الأدلة والوثائق** وانقر **بحث**، أو انقر **فتح الدليل**.`
6. **Both guides, line 166 (irrigation, step 6):** there is no **Recalculate design** button. The last sentence becomes:
   - EN: `To adjust it, click **Change answers**, correct them and click **Calculate design** again. Click **Print design** to print.`
   - AR: `للتعديل انقر **تغيير الإجابات** وصحّحها ثم انقر **احسب التصميم** مرة أخرى. وللطباعة انقر **اطبع التصميم**.`
7. **Both guides, line 139 (Ask for help, step 1):** on a wide screen there is no **Ask for help** button, because the help is already open. The first sentence becomes:
   - EN: `1. On a computer screen, **Live help** is already open beside the step. On a phone or tablet, click **Ask for help** to open it.`
   - AR: `1. على شاشة الحاسوب تكون **المساعدة المباشرة** مفتوحة بجانب الخطوة. وعلى الهاتف أو الجهاز اللوحي انقر **اطلب المساعدة** لفتحها.`
8. **Both guides, lines 216 and 220 (Share a finished project, steps 2 and 6):** the community profile and the rules are asked for only after **Send for checking**, not before, and a post can be for **Everyone** or **Followers** only, not for **Nobody**. Remove step 2, move its content behind step 6, and number again:
   - EN: `Pick **Everyone** or **Followers** under **Who can see it?**, then click **Send for checking**. The first time, Sanad then asks for **Your community profile** (**Handle** and **Display name**) and for your agreement to the community rules (**I accept**). Your account email and real name are never shown.`
   - AR: `اختر **الجميع** أو **المتابِعون** تحت **من يمكنه رؤيته؟** ثم انقر **إرسال للفحص**. في المرة الأولى يطلب سند بعدها **ملفك في المجتمع** (**المعرّف** و**الاسم المعروض**) وموافقتك على قواعد المجتمع (**أوافق**). لا يظهر بريدك ولا اسم حسابك أبدًا.`
9. **Both guides, line 221 (Share a finished project, step 7):** **Waiting to publish** is a tab that only reviewers and administrators have. An ordinary author sees only the sentence that the post was sent for checking.
   - Replace the first sentence. EN: `The page then says that your post was sent for checking. Until it is published, only you and reviewers can see it.` AR: `تخبرك الصفحة بعدها أن منشورك أُرسل للفحص. وحتى يُنشر لا يراه إلا أنت والمراجعون.`
   - For the rest, make a post that is not published as an ordinary user, see by which clicks its author reaches it, and describe exactly that way in both guides. If no screen leads there, do not build one in this task: say so in the guide's sentence honestly and list it for the final review.
10. **`tests/unit/docs/documents.test.ts`, "names every screen, button and field in the guides exactly as the app shows it":** it compares names with the message files, so names that no screen shows passed (changes 4, 5 and 6). Make it also fail when none of the message keys with that text is used in `src`. Keys built from parts (`` t(`status.${x}`) ``) count as used when their family is used. The text keys `manualsearch.result.openLink`, `documents.search.title` and `farm.recalculate` are read by nothing: remove them in both languages after checking again.

After the changes: run the unit tests, types, lint and the build, and the browser files `safety`, `farm`, `full` and `workspace`; then the full browser suite once, because change 1 is in the code. Compare the changed guide sentences with the running app in both languages.

## Suggestions
For the final review:
- The new-project page says "leave this empty and we will suggest a field", but there is nothing to leave empty. Showing the list of fields from the start would be clearer; then the guide could be shorter again.
- `scripts/lib/restore.ts`: when only the clean-up after a successful swap fails, the message says that the restore failed and does not say where the old data is. No data is lost.
- `server.log` is checked for its size only at a start; a Sanad that runs for months would let it grow.
- Backups are not encrypted, and the project page loads 426 KB of scripts (both already named in round 2).

For the owner to try: the double-click on `start-sanad.cmd` in a folder with a space, with and without a key; camera and microphone; one search for a manual with a real key.

## New mistakes to avoid
- When the AI cannot be asked (limit, budget, failure), keep the stricter safety level it gave earlier; only a new answer may lower it. Test the second assessment, not only the first.
- A name in a guide must be on a screen, not only in a message file: unused texts look right in a test. Follow the guide on the running app as a new, ordinary user, not as an administrator.

Run usage: model=claude-opus-5-6 tokens_in=~5000000 tokens_out=~50000 paid_by="Claude plan" minutes=35 started="2026-12-24 22:00 UTC"

VERDICT: CHANGES REQUIRED

## Fix commit message

sanad/28-hardening round 3: review fixes (fix 2 of 3)

1. Safety: without a new AI answer (hourly limit, daily budget, failed call, no AI) the level the AI
   set earlier stays, with its hazards, reasons, open questions and professional, however often the
   job is assessed again and also after the description was changed. Ticked boxes stay. The written
   rules may still raise the level; only a new AI answer lowers the AI's.
   More than the review asked, same mistake: a level that came from a written rule the AI had named
   was lost too; those rules are now saved (aiRuleIds) and kept. For results saved before this
   change, every rule of an AI answer counts as named. Reading the last result and saving the new one
   happen under a lock on the project, after the AI call, so an assessment without the AI cannot
   overwrite an AI answer saved at the same moment. docs/SECURITY.md says so.
   Not kept: a level that only the written rules gave, when their words are gone from the text.
2-6. Guides, both languages: field, irrigation, manual links, manual search and design sentences as in
   the review.
7. Done differently: Live help is not beside the step but below it, at 1280, 1536 and 1920 px, so the
   guides say "below the step: scroll down to it".
8. As in the review, plus the choice "Who can see your profile and posts?", which the form requires.
9. No tab or button leads a first-time author to a post that was not published. The guides say so and
   give the two ways that work: the own name on a published post or comment, or the address
   /en/u/<handle>. For the final review: a link to one's own page is missing.
10. The guide test now fails for a name that no screen asks for; it fails on the old guides. A key
   built from parts still counts for its whole family. The three unused texts are removed.

Checks on this exact code (Node 24, Chromium, Linux):
- new safety tests before the fix: 18 of 22 failed; after it: all pass
- typecheck: clean
- lint: 0 errors, 17 warnings (as before)
- unit: 3263 passed in 372 files (60 s per test, as scripts/wf.sh runs them)
- build: passed
- browser, phone, tablet and desktop: 200 passed, 61 skipped by device size, 0 failed
- changed guide sentences followed in the running app in English and Arabic with the scripted AI

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RsLnapKYznPcHYcm2WRqYy
Run usage: model=claude-opus-5-6 tokens_in=~5000000 tokens_out=~50000 paid_by="Claude plan" minutes=103 started="2026-12-24 22:34 UTC"

