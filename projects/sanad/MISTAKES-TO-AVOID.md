# Mistakes to avoid (Sanad)

Mistakes that earlier tasks made and reviews caught, grouped, most frequent first. Workers and testers read this
before they start; reviews add each new mistake that could happen again (the owner's rule, 17 December 2026).
Keep each line short; add the task number in brackets.
From 18 December 2026 (the owner's rule) every item is shown at the top and the end of an app task's prompt, with an id
(M1... for the numbered items, R1... for "Added by reviews" in order), and the worker answers each id in
MISTAKES-CHECK.md; a gate fails the round before the tester when it is missing, skips an item or answers vaguely.

## Repeated in several tasks
1. **Browser tests that fail on their own wording, not on the app.** A locator that matches two elements (strict mode),
   text that is not visible, a fixed short wait, or a step that races the page (reload during a wait). Use roles and
   test ids, scope locators to their form or card, wait for the state you need, and run the browser tests before you
   finish. [04, 05, 07, 08, 12]
2. **Two writers of the same data at once.** Read-then-write without a guard lets two requests (or two parts of one
   page) both pass a check: two answers started, two status changes, the newer save lost, a safety checklist emptied
   because two sections each ran `assessRisk`. Guard the write (unique index, conditional UPDATE, advisory lock), and
   compute shared data once per request (React `cache`). [03, 07, 08, 09, 12, 15]
3. **Type errors that break `npm run check`**, often in tests (a variable assigned only in a callback, a missing
   optional field, a narrowed union). Run the typecheck on test files too. [05, 06, 10]
4. **Text only in English, or Arabic slips.** Visible text hard-coded in a component, English-only error messages from
   a library, Arabic grammar slips, text without `dir="auto"` where the other language can appear. Every visible
   string goes through the message files in both languages. Text written in a component now fails the checks (22
   December 2026); Arabic wording and `dir` still need your eye. [01, 03, 04, 08, 11, 13, 32]

5. **Fixing one spot of a problem that appears in many places.** Raw `{{fact}}` codes were fixed in one field per
   attempt and missed in tools, materials, print view and summary, three times; fixing the shared text helper solved
   it. Search the whole product for every place first, fix the shared helper or component, and search again before
   calling it done. [15]

6. **Handing back a fix without the full checks.** A fix that ran only the tests of what it changed left "Create my
   guide" disabled and broke all 6 workspace browser tests. Before handing back any fix, run every check, browser
   tests on phone, tablet and desktop included, and fix what fails. [15]

## Arabic and unusual input
7. Arabic matched as substrings or only in one form: check whole words, alef forms (أ إ آ ا), taa marbuta/haa,
   yaa/alef maqsura, attached و/ب/ال and pronoun suffixes (ه، ها، هم), dual and plural forms. The checks now fail `\b` next to Arabic letters and a hand-written
   `to_tsquery` (use `buildWordTsQuery`); the other forms still need your own tests. [10, 12, 13, 14, 26, 59, 62]
8. Invisible or look-alike characters defeat checks: run NFKC, strip zero-width and bidi marks, harakat and tatweel
   before testing text; fold Arabic-Indic and Persian digits. The checks now run every new word filter
   with hidden characters in its own words, and fail a pattern that strips only some of them (U+2060, U+061C and U+00AD
   were missed). [10, 12, 14, 26, 62]
9. Numbers and units: `25` inside `25.4`, a range dash read as minus (`10–12`), unit words in other spellings
   (`metres`, `N m`, `12v`, `كيلوفولت`). Match on token boundaries. [10, 13]

## Safety text
10. Raw `{{fact:ID}}` and `{{check}}` codes left in shown or spoken text. Every field that can hold them (titles,
   goals, tools, materials, print view, read-aloud) goes through `resolveTokens`/`RichText`. [15]
11. Safety word lists too broad or too narrow: an exception that hides a real danger, a safe make-safe step deleted, a
   hands-on verb missed ("take ... off", "undo"). Test both directions in both languages. [13, 14]

## Scope and honesty
12. Changing files outside the brief, or other tasks' tests or lessons, just to make checks pass (for example adding
    pictures to lessons to pass a content test). Report the failure instead; known failures are listed in
    `KNOWN-FAILURES.md`. [15, 63]
13. Claiming in REPORT.md that something is fixed everywhere when only some places were changed. List the exact
    places. [15]
14. Weakening a check: `.skip`, `eslint-disable`, `@ts-ignore`, a lower limit. The guard flags these; give the reason
    or do not do it. [12, 15]

## What testers missed
Testers passed work that reviews then sent back. Test for these in every task they fit.
15. **Testing the shape, not the meaning.** Tests checked that labels stay inside a picture and do not overlap each
   other, but not that a label is clear of lines and arrows, or that a marker sits on the side it names. Test what a
   picture or output means, and look at a rendered picture in English and Arabic. [16]
16. **One example per rule.** Each fix attempt tested one more Arabic refusal form, so each fix covered only that form
   and the loop ran out (ف/و in front, pronoun on تقديم, then ة to ت on مساعدة). When a word or phrase check misses one
   form, test the whole set at once in one table test: prefixes, every pronoun, ة/ت, harakat, tatweel, hidden marks,
   other common wordings, and look-alikes that must not match. [18]
17. **New lint warnings counted as a pass.** An unused variable or constant left by the change passes lint with 0
   errors (`problemsFromInput`, `ELECTRICAL_CONTEXT_RE`). Remove new unused code. From 20 December 2026 the checks
   enforce this: "lint warnings compared with main" fails when a changed file has more warnings of a rule than on main,
   and names each new one (in wf-check, GitHub's checks and the agent's quick check). Fix them; never switch a rule off.
   [16, 18, 22]
18. **Numbers and units in Arabic text not checked as shown.** A Latin unit or list number in right-to-left text shows
   as "cm 40" or "العرض .1". Test the Arabic string as shown: Arabic unit words, or bidi marks around the number. [16]
19. **New screens tested in English on desktop only.** Run each new browser flow in Arabic and on phone and tablet
   too. [16, 18]
20. **A test that skips quietly** (for example when Python is missing) proves nothing in CI. Make the skip visible, or
   fail when the tool is missing in CI. [18]

## Good habits from the Opus comparison build (the owner's rule, 18 December 2026)
The Opus-only build of task 20 did these better than the loop's build. Workers and testers follow them in every task
(also in `templates/WORKER-RULES.md` rules 11 to 16 and `templates/TESTER-RULES.md` step 8).
21. **Real-looking examples, flexible matching.** Example and test data reads like what a real user types (a few
   sentences with real details), and required words accept several wordings, not one exact phrase. [20]
22. **Checked links only.** Every manual or source link opens the right page, checked; never a company home page. Drop
   a link you cannot check. [20]
23. **Never bend content to pass a check.** Keep translations and example texts faithful; fix the check or report the
   false alarm. [20]
24. **Small files, no silent errors.** Split large files by job; never catch an error and ignore it without a log. [20]
25. **Use the app's own path.** Buttons and actions go through the existing route and service, not a shortcut. [20]
26. **Don't hide app bugs in tests.** Fix the bug or report it; no reload, extra wait or retry to get past it. [20]

## Quality rules from the loop-versus-Opus comparison (the owner's rule, 20 December 2026)
27. **Links from the brief, never a home page.** Use the exact, already-checked links the brief lists for its facts. A
   company home page, a general portal or a search page is never a source (a "PP-R technical info" link that was only
   the maker's home page). Open any other link you add and read that it states the fact. [20, 21, 23]
28. **First-person, realistic examples.** Examples and test data are a real person's problem in their own words, with a
   real symptom and the model, size or marking where it matters ("My Bosch WAN28281GB shows E18 and stops with water
   in the drum"), not a one-line title. [20, 21]
29. **The learner is an adult.** Keep safety strict for genuinely dangerous work and keep every safety rule and word
   list, but never write "ask an adult" or treat an ordinary owner's task (resetting a tripped breaker, closing a stop
   valve, checking tyre pressure) as off-limits. Too much caution is a mistake too. [21]

## Lesson quizzes (the owner's rule, 20 December 2026)
30. **Quizzes you can pass without reading.** Every wrong option is a mistake a real beginner might make about the same
   part, symptom or step, as long and serious as the right answer: never a joke, an unrelated part or an impossible
   effect ("an overfilled washer reservoir" for a spongy clutch). The right answer is taught in the lesson, is not
   the longest or shortest in 3 or more questions of a lesson, and sits in at least three positions per lesson;
   Arabic options match the English. [31, 33]
   The lesson checker (`scripts/academy/check.ts`, `npm run check`) now FAILS a lesson file whose right answers use
   fewer than 3 positions or are the longest option in 3 or more questions, and warns when they are the shortest in 3
   or more (owner, 20 December 2026). Run it before you finish.

## Added by reviews
- Arabic words ending in ة change it to ت before an attached pronoun (مساعدة, مساعدته, مساعدتك): matching the bare word plus a suffix misses them. Normalise with the shared `normalizeSafetyText` and list the ت-forms with every pronoun (ك ه ها هم هن كم كما كن ي نا), with tests for each. [18]
- An Arabic phrase check that starts at a word (لا, لم) misses it when ف or و is attached in front (فلا، ولا): allow the attached conjunction before the first word, with a test. [18]
- Diagram labels drawn on top of a line (edge labels centred on their arrow) are crossed out and hard to read; give labels a background or place them off the line, and look at a rendered picture in both languages before finishing. [16]
- Markers on a measured shape placed by list position instead of the side being measured ("Height" pointing at the bottom edge); a measurement picture must point at the real side, or say which side in the spec. [16]
- Do not handle "not" by deleting the words after it: a fault is often described with a negation ("does not drain", "لا تصرف"). Keep negated words with a "not:" mark so "not draining" matches "not draining" but never "draining" or "leaking". [29]
- Removing a quoted name or value from text: never `split(literal).join('')` or an unanchored regex; anchor both ends on letter/digit boundaries so "ali" does not cut "quality" and "seal" does not cut "sealant". [29]
- Widening a word window to catch one missed phrasing (a connector before or after the pair) without testing the safe sentences that now fall inside it, such as protective advice ("avoid contact with", "protect your eyes from") and general warnings ("is harmful to"): for every widened match, add tests for the safe wordings it newly reaches. [17]
- Data said to come from a named table (FAO-56 crop coefficients) must be checked row by row against that table, with the row named (ground cover, frost); a value near the right one is still wrong. [19]
- Never call the AI inside a database transaction or while holding a row lock: on PGlite the whole app waits. Save first, then call the AI. [19]
- Narrowing a safety matcher to stop false alarms (advice or hazard words) can hide real incidents worded with the same words ("X is dangerous and got in my eye", "I did not protect my eyes and..."): a skip rule must not fire when an incident verb or a negation is present; test those first. [17]
- A word rule changed in one language must give the same result for the same sentence in the other language, including through fixed phrase lists. [17]
- Every number a code-built prompt block tells the AI to use (pipe classes such as PN8 included) must also be in that guide's allowed numbers, or the claim check flags it and the repair removes it; test by scanning the block with the allowed numbers. [19]
- After merging tasks built side by side, check every rule of the brief that reaches another module ("and the assistant too") against the other task's new code: a module added in parallel can quietly miss data this task was asked to feed it. [19]
- An "exempt this safe sentence" regex that runs to the end of the field lets a second, unsafe instruction after ";" or "," slip through: split into clauses first and judge each clause alone. [20]
- A negation check that looks back to the start of the clause also covers advice after "because", "since" or "you can": end the negation's reach at those words and test a sentence that negates one thing and then gives the forbidden advice. [20]
- A test that reloads the page after a step (ticking safety boxes) hides a screen that does not update by itself: assert the next button works without a reload. [20]
- While fixing, rerun only the failing tests (for example just the affected browser specs), not the whole 30-minute suite after every change; run the full checks once at the end, before handing back (the owner's rule, 18 December 2026). [20]
- Before writing a browser test, read the app code for every screen and gate the journey passes through (for example the safety boxes on a high-risk job), so the test follows the real flow and a missing step is caught in one go (the owner's rule, 18 December 2026). [20]
- Exempting a whole clause because it starts with a hand-off to a professional ("Call a licensed electrician to ..., and replace the breaker") lets the reader's own work through after a comma, "or", "so" or "before you": split there too, join back only "who ..." clauses about the professional, and never exempt a clause in which "you" does something. [20]
- When a review's instruction lists separators or cases, implement every one or say in the commit why one was left out. [20]
- An exception pattern that lets any words come before the professional's name ("or <any two words> utility/person") lets the reader's own verb through ("or open the utility cabinet and reset the breaker"). List the allowed describing words, and test a verb-first sentence for each exception. [20]
- Never give a client component a React key built from its server data to pick up new props: every router.refresh() after an action remounts it and closes what the person has open (a photo panel, a dialog, a click in flight), which made task 10's browser steps fail at random. Key it on the record's id and take changed data in during render. [10]
- A browser test that names a lesson as "not written yet" breaks when a lesson task writes it: read the content files to pick one that has no lesson file. [10]
- A safety-rule exception added to stop a false alarm in one example ("from the well", "well water", "من الخزان", "رافعة مقص") also hides real hazards worded the same way. Use the example's exact wording as the exception, and add probe sentences that must stay professional-only (going into the well or tank, lifting under a car) in both languages. [20]
- A list of accepted words for a required concept must cover the plural and other natural wordings in both languages ("brake" and "brakes", "افصل القاطع" and "أطفئ القاطع"): the matcher wants whole words, so each form is its own entry. [20]
- A safety trigger must match whole words only. Test that it does not fire inside a longer word ("أساس" in "أساسيات", "under the car" in "cartridge", "بئر" in "كبير") and that it still fires on its plural, dual, pronoun and attached-prefix forms ("فراملها", "خزانًا", "بالبئر", "braking"). [13, word list]
- Rule exceptions are blanked out as plain text before matching, so an exception hides every danger worded with the same words ("parking brake set" also hid "parking brake set but it does not hold"). Use the lesson's exact wording, and for each exception add a danger test that contains the same words plus a real failure, in both languages. [13, word list]
- When you shorten a source sentence for user-facing safety text, keep who does what: "services are contacted on a normal number" is not "services use a normal number". Check the wording against the source in both languages. [13, Canada note]
- A word rule that matches a verb when the object appears anywhere later in the sentence flags safe text ("start your observation at the gas meter") and misses other word orders ("turn the valve on"): require the object within a few words of the verb, test both word orders, and test safe sentences too. [21]
- Practical tasks must undo every change they ask for (a closed main valve is opened again) and every marking point must be something the required photos or notes can show. [21]
- A source page can still answer and yet no longer hold the fact: the CIA World Factbook was retired on 4 Feb 2026 and every page now shows a farewell article. Open each source and read that it states the fact; a link check that only sees the page answer misses it. [23]
- Catching a failed AI call and treating it like a bad answer saves the original text as a "translation" and retries every field: when the call itself fails, retry the call once and then fail the job; retry per field only for answers that fail the checks. [23]
- A dash with a space before it and none after it ("at -5°C") is a minus sign, not a range: a range rule that ignores spaces drops real minus signs. [23]
- فدان (feddan, about 4,200 m²) is not an acre: write إيكر for acre in Arabic and never map one to the other. [23]
- Arabic plural messages need two/few/many forms, not only one/other ("عنصران", "11 عنصراً"). The checks now fail a count without them. [23]
- A browser privacy check where the second person lacks the filter (country, city) passes without proving anything: give the second person the same filter so a leak would show. [23]
- Every new per-user rate-limit key must be deleted in the module's user-data delete hook and checked in the every-table test. [23]
- A wording change made by find-and-replace across a content file must be reread in every place it landed: it can split a phrase ("للوحة من الأمام مباشرة البيانات") or carry the wrong meaning into another item ("before and after cleaning" in a watering task). [21]
- When a regex is tightened (word boundary, distance limit), rerun the cases the old version caught, plurals included, so the fix does not quietly drop them. [21]
- A reviewer that asks for changes must not also push its own fix commit: the workflow records it as a separate fix round and uses up one of the three Opus fixes. [21]
- Quiz wrong options that name an unrelated part or an impossible effect (a washer reservoir for a slipping clutch) let anyone pick the answer without reading: every wrong option must be a real mistake or belief about the same part or symptom. [31]
- A test that checks a content folder holds exactly one level's files breaks as soon as the next level is written into the same folder: check against the syllabus, not against a fixed level. [31]
- A quiz answer must be taught in the lesson text; if the reason only appears in the answer (the hybrid jump-start converter), add it to the text or change the question. [31]
- Every wrong quiz option must be a belief a real beginner could hold; a wrong option that is impossible or a joke ("the fan cools gas into pools") gives the answer away, and so does a right answer that is the only short or only long one. [33]
- Quiz answers must not follow a fixed position pattern (1,3,1,3,1); spread the right answer over at least three positions in each lesson. [33]
- A step that tells people what not to do alone ("don't lift covers without tools") reads as permission to do it with tools; say who does it instead ("leave covers closed for the specialist"). [33]
- A reviewer screen that lists every submission also shows reviewers who are learners their own work, including private reviewer-only data (AI pre-check). Leave the viewer's own items out of the list and give 404 on their detail, not only refuse the decision. [22]
- A "public" interface built by filtering whole categories still carries private parts inside them (reviewer user ids, items the holder hid). Build a separate public shape, field by field. [22]
- An ICU `zero {…}` branch never fires in English. Use `=0 {…}` when a zero message is needed, and check both languages give the same meaning for 0. [22]
- An index declared in the Drizzle schema must also be created in the migration. Tests run on the migrations, so a missing index goes unnoticed. [22]
- A caption or label passed as a zoomable viewer's `overlay` is drawn on top of the picture and scales with it, so it hides part of the picture at every zoom. Put text beside the picture, never on it. [64]
- A rule tested with an input that cannot exist in real data (a picture slot on a `warning` block, which has no picture) passes while the rule never fires. Build test content in the real shape and check the rule fires on the real lessons. [64]
- Removing duplicates by a key that repeats across lessons or folders (a bare file name such as `steps-3-2.webp`) merges different items: include the lesson or full path in the key and in what people see. [64]
- One screen that formats some numbers with `Intl.NumberFormat('ar-JO')` and passes others raw to next-intl shows Arabic-Indic and Latin digits side by side; format all numbers on a page the same way. The checks now fail `ar-JO` and other locales with Arabic-Indic digits: use `ar`. [64, 26]
- A SQL prefilter added beside JS matching must normalise the same way in SQL (Arabic-Indic digits, alef forms, case), or it drops rows the JS check would accept: `regexp_replace(lower(text), '[^a-z0-9]', '')` deleted ٢٨٢٨١ instead of folding it. Use the shared SQL normaliser and test with Arabic-Indic digits. [24]
- Never build one sentence from two translated fragments joined in a component ("We understood: X" + ", codes: " + codes); use one message with placeholders or rich tags so each language keeps its own word order. [24]
- A test that counts content (modules, practicals) with a fixed number breaks as soon as a new syllabus file adds level 1-2 modules: count from the syllabus files and check that each module has what it needs. [34]
- A lesson syllabus that adds level 1-2 modules in a launch field needs two practicals per new module in `practicals.json`, or task 21's checks fail. [34]
- In Arabic, write the plural of a rubber seal as الحشوات, not جِلد, which readers take as "skin" or "leather". [34]
- A test that needs a module with few quiz questions must make that module small itself (draft the other lessons) rather than rely on a real module staying small, because new syllabus files add lessons to it. [36]
- In electrical and gas practicals and exercises, write observe-and-record steps without hands-on verbs, even negated ones ("open only the outer door", "nothing was unplugged"): the check reads them as hands-on work. [36]
- In Arabic, call a cable gland حلقة إحكام or جلبة, not جلدة, which reads as "skin" or "leather". [36]
- Never tell learners to store farm chemicals "uphill": away from homes, food, feed and water, never above or upslope of them. [38]
- A picture brief must not name things that carry print or numbers (seed packets, labelled bottles, receipts, open notebooks, thermometers, scales); ask for plain, blank or turned-away ones. [38]
- A wrong quiz option that is partly true ("covers reduce evaporation") is not a wrong answer; pick beliefs that are false. [38]
- Do not call hot-climate bark sunburn "summer sunscald"; sunscald names a winter injury. [38]
- In Arabic farm lessons a hoe is معزقة (not فأس, an axe) and a mower is جزّازة (not حصادة, a harvester). [38]
- Arabic lesson text often drops one item of an English list; compare lists item by item. [38]
- A test that looks for one lesson in a paged list must filter by that lesson's field: a new field that sorts first pushes it off page 1. [38]
- A form component (such as a profile form shown on demand) rendered inside another `<form>`: the browser drops the inner form and its button submits the outer one. Render it next to the outer form, and cover the flow with a browser test. [25]
- A badge or counter that shows a plural sentence: Arabic dual and singular forms carry no digit. Show the number itself and give the sentence to screen readers. [25]
- Paste wax is a surface finish, not a penetrating oil; name each finish's own cleanup solvent (alcohol for shellac). [41]
- A safety line that says "test on scrap" must match the exercise; never send learners to test on furniture. [41]
- Concealed hinges have three adjustments, not always three screws on the arm; do not count screws a model may not have. [41]
- Do not say every bonded wheel has an expiry date; many resin-bonded wheels do, vitrified ones usually do not. [43]
- Count the items before writing "five parts" or "three checks"; the agent's numbers were wrong three times. [43]
- In gas or electrical practicals, avoid Arabic action verbs (سحب, فك, وصل) near gas words even inside part names. [43]
- A test must hold when any academy field gets lessons, because a new lesson set lands every few days. Never assume that a field has no lessons, a fixed number of them, or that a lesson, field or category stays inside a capped or paged list. Read the count from the content files, look up an unwritten lesson from the files (and skip that step when none is left), or build the case in a temporary content folder. [41]
- Do not close a queue item without settling its content: a warning on a waiting post must leave it in the queue, and correcting or deleting content must close its old cases. [26]
- Do not offer an action for a type of content that cannot show its effect (for example, "limit" on a comment that has no place for the warning). [26]
- Do not give every field of a form the same label; test the labels by name. [26]
- When the AI writes text a person will read, tell it that person's language. [26]
- When counting repeated words, leave out filler words and count copied text once. [26]
- Product code never checks whether it runs under a test. [26]
- When an action is refused for one state ("waiting"), list every other state of the same content (turned down, removed, hidden by reports) and test the action in each. [26]
- A test about two actions at once must require the exact number that may succeed, never compare the result with itself. [26]
- An action that leaves the content in the same state must not delete the reason for that state or use up the author's only review request. [26]
- Never edit a migration file that was already applied, not even to repair its order; add a new file, and test it on a database that already holds data. [27]
- Test a job that calls the AI through the real AI wrapper with the scripted provider; a hand-made AI object in a test hides a schema that cannot be sent. [27]
- A Playwright `.first()` can pick an element inside a closed dialog; start from the visible section. [27]
- A hidden item must stay hidden through every action that changes its state (edit, restore, write again): test after each one what a reader can open, not only the status. [27]
- When an action is allowed only in some states, compare that list with the states in which readers can see the item; hiding must work in all of them. [27]
- When a fix changes who can see something, read every sentence and message on that screen again: a note such as "readers keep seeing the published version" must follow what readers can really open, not only the status. [27]
- Inverter and power-board capacitors can stay dangerously charged for many minutes; never write "briefly". [35]
- In Arabic appliance lessons a door gasket is جلدة, plural جلدات; "جلد" means leather. [35]
- "Flammable" is قابل للاشتعال; "مشتعل" means already burning. [35]
- Advice to note a fault code before switching off needs its exception: smoke, sparks or water, cut the power first. [35]
- Fused test leads are مجسات مزودة بمصهرات in Arabic; "منصهرة" means melted. [37]
- Never advise a wind-sheltered place for a generator: still air holds carbon monoxide. [37]
- An emergency lesson about electric shock must say to check breathing and start CPR once the power is off. [37]
- A panel slot without its cover is a danger, never a harmless quiz option. [37]
- Long metal pipes near overhead wires are carried low and level, never upright. [39]
- Growing medium or plants with root disease never go to a small compost pile: bag them and take them away. [39]
- "Never mix bleach with other cleaners" holds everywhere, not only indoors. [39]
- Spider mites are الحلم (العنكبوت الأحمر) in Arabic; العناكب are helpful spiders. [39]
- A hoe is معزقة, not فأس; a rubber grommet is حلقة إحكام, not جلدة; sorghum is سورغم, not ذرة علفية. [39]
- A handheld router's bit turns clockwise seen from above; feed counter-clockwise around outside edges. [42]
- Boards cup because their two faces shrink by different amounts, not because of which face dries first. [42]
- Sapwood is الخشب النسغي in Arabic, never عصارة (sap); a steel post base is قاعدة, never حذاء (shoe). [42]
- "Suspected dry rot" is ما يُشتبه بأنه تعفن جاف; never "suspected of dryness". [42]
- "Never enter a tank alone" is wrong: a beginner never enters a tank or cistern, with or without a helper. [40]
- First aid for a chemical splash starts with running water at once, then the phone call. [40]
- Never tell a beginner how to look for a hydraulic leak, not even with cardboard: stop, tag out, call a mechanic. [40]
- Sterile or treated sample bottles from a lab are never rinsed. [40]
- Acidosis: the pH falls and acidity rises; in Arabic ترتفع الحموضة, never تنخفض. [40]
- Never tell a learner to feel a motor by hand for heat, least of all near water. [40]
- A sliding gate's track is level along its length; drain the water sideways, never by sloping the track. [44]
- WPQR and PQR record a procedure's test; a welder's own test is a WPQ or WQTR. [44]
- Pickling is التخليل, passivation is التخميل; pilot flames are الشعلات الدليلية, never شعلات الإرشاد. [44]
- After a chemical splash, rinse at once; reading the data sheet comes second. [44]
- Eye splash with cement: at least 20 minutes of clean running water, then urgent care; never "a rinse". [45]
- Asbestos cannot be recognised by eye: never "if it looks fibrous"; say to have it tested. [45]
- Unequal diagonals: push in the two corners at the ends of the longer one. [45]
- Tiles move across the ridges: عموديًا على الخطوط, never بعكس الخطوط. [45]
- Scaffold tag colours differ between sites: say to read the tag and the site's colour key. [45]
- A practical may only be marked on what its photos show or its instructions ask for. [45]
- A limit on AI calls must never stop work that can be done without the AI, above all safety rules and saving. [28]
- Give every page its own browser title, and check it with a test that opens every page. [28]
- Check text at 200% on every page, not on a few chosen ones. [28]
- Do not cure one layout problem with a rule for the whole page; fix the component. [28]
- When the AI cannot be asked (limit, budget, failure), keep the stricter safety level it gave earlier; only a new answer may lower it. Test the second assessment, not only the first. [28]
- A name in a guide must be on a screen, not only in a message file: unused texts look right in a test. Follow the guide on the running app as a new, ordinary user, not as an administrator. [28]
- A saved safety level belongs to the text it was judged on: save a fingerprint of that text, and judge again before a guide is made when the description, product or design has changed. Test the normal order: describe, open the page, confirm the product, ask for the guide. [28]
- A result that took time (an AI call) must be compared with the present data under the lock before it is saved; a late answer for old text must not replace a newer one. [28]
- Judge and use the same text: read the project after its safety level was judged, or compare the fingerprint of the text that is really used. A check that only compares two judgements misses a change between reading and judging. [28]
