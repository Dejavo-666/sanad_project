# MISTAKES EARLIER TASKS MADE: AVOID EVERY ONE (read this first)
Reviews caught each mistake below in an earlier task of this project. Every item applies to you, not only the ones that look related: read all 146 now, keep them in mind while you work, and check your work against each one before you finish. The same list is repeated at the end of this prompt, with the file you must fill in (MISTAKES-CHECK.md). Without it, or with an item skipped or answered vaguely, your round fails before the tester sees it.

M1. **Browser tests that fail on their own wording, not on the app.** A locator that matches two elements (strict mode), text that is not visible, a fixed short wait, or a step that races the page (reload during a wait). Use roles and test ids, scope locators to their form or card, wait for the state you need, and run the browser tests before you finish. [04, 05, 07, 08, 12]
M2. **Two writers of the same data at once.** Read-then-write without a guard lets two requests (or two parts of one page) both pass a check: two answers started, two status changes, the newer save lost, a safety checklist emptied because two sections each ran `assessRisk`. Guard the write (unique index, conditional UPDATE, advisory lock), and compute shared data once per request (React `cache`). [03, 07, 08, 09, 12, 15]
M3. **Type errors that break `npm run check`**, often in tests (a variable assigned only in a callback, a missing optional field, a narrowed union). Run the typecheck on test files too. [05, 06, 10]
M4. **Text only in English, or Arabic slips.** Visible text hard-coded in a component, English-only error messages from a library, Arabic grammar slips, text without `dir="auto"` where the other language can appear. Every visible string goes through the message files in both languages. Text written in a component now fails the checks (22 December 2026); Arabic wording and `dir` still need your eye. [01, 03, 04, 08, 11, 13, 32]
M5. **Fixing one spot of a problem that appears in many places.** Raw `{{fact}}` codes were fixed in one field per attempt and missed in tools, materials, print view and summary, three times; fixing the shared text helper solved it. Search the whole product for every place first, fix the shared helper or component, and search again before calling it done. [15]
M6. **Handing back a fix without the full checks.** A fix that ran only the tests of what it changed left "Create my guide" disabled and broke all 6 workspace browser tests. Before handing back any fix, run every check, browser tests on phone, tablet and desktop included, and fix what fails. [15]
M7. Arabic matched as substrings or only in one form: check whole words, alef forms (أ إ آ ا), taa marbuta/haa, yaa/alef maqsura, attached و/ب/ال and pronoun suffixes (ه، ها، هم), dual and plural forms. The checks now fail `\b` next to Arabic letters and a hand-written `to_tsquery` (use `buildWordTsQuery`); the other forms still need your own tests. [10, 12, 13, 14, 26, 59, 62]
M8. Invisible or look-alike characters defeat checks: run NFKC, strip zero-width and bidi marks, harakat and tatweel before testing text; fold Arabic-Indic and Persian digits. The checks now run every new word filter with hidden characters in its own words, and fail a pattern that strips only some of them (U+2060, U+061C and U+00AD were missed). [10, 12, 14, 26, 62]
M9. Numbers and units: `25` inside `25.4`, a range dash read as minus (`10–12`), unit words in other spellings (`metres`, `N m`, `12v`, `كيلوفولت`). Match on token boundaries. [10, 13]
M10. Raw `{{fact:ID}}` and `{{check}}` codes left in shown or spoken text. Every field that can hold them (titles, goals, tools, materials, print view, read-aloud) goes through `resolveTokens`/`RichText`. [15]
M11. Safety word lists too broad or too narrow: an exception that hides a real danger, a safe make-safe step deleted, a hands-on verb missed ("take ... off", "undo"). Test both directions in both languages. [13, 14]
M12. Changing files outside the brief, or other tasks' tests or lessons, just to make checks pass (for example adding pictures to lessons to pass a content test). Report the failure instead; known failures are listed in `KNOWN-FAILURES.md`. [15, 63]
M13. Claiming in REPORT.md that something is fixed everywhere when only some places were changed. List the exact places. [15]
M14. Weakening a check: `.skip`, `eslint-disable`, `@ts-ignore`, a lower limit. The guard flags these; give the reason or do not do it. [12, 15]
M15. **Testing the shape, not the meaning.** Tests checked that labels stay inside a picture and do not overlap each other, but not that a label is clear of lines and arrows, or that a marker sits on the side it names. Test what a picture or output means, and look at a rendered picture in English and Arabic. [16]
M16. **One example per rule.** Each fix attempt tested one more Arabic refusal form, so each fix covered only that form and the loop ran out (ف/و in front, pronoun on تقديم, then ة to ت on مساعدة). When a word or phrase check misses one form, test the whole set at once in one table test: prefixes, every pronoun, ة/ت, harakat, tatweel, hidden marks, other common wordings, and look-alikes that must not match. [18]
M17. **New lint warnings counted as a pass.** An unused variable or constant left by the change passes lint with 0 errors (`problemsFromInput`, `ELECTRICAL_CONTEXT_RE`). Remove new unused code. From 20 December 2026 the checks enforce this: "lint warnings compared with main" fails when a changed file has more warnings of a rule than on main, and names each new one (in wf-check, GitHub's checks and the agent's quick check). Fix them; never switch a rule off. [16, 18, 22]
M18. **Numbers and units in Arabic text not checked as shown.** A Latin unit or list number in right-to-left text shows as "cm 40" or "العرض .1". Test the Arabic string as shown: Arabic unit words, or bidi marks around the number. [16]
M19. **New screens tested in English on desktop only.** Run each new browser flow in Arabic and on phone and tablet too. [16, 18]
M20. **A test that skips quietly** (for example when Python is missing) proves nothing in CI. Make the skip visible, or fail when the tool is missing in CI. [18]
M21. **Real-looking examples, flexible matching.** Example and test data reads like what a real user types (a few sentences with real details), and required words accept several wordings, not one exact phrase. [20]
M22. **Checked links only.** Every manual or source link opens the right page, checked; never a company home page. Drop a link you cannot check. [20]
M23. **Never bend content to pass a check.** Keep translations and example texts faithful; fix the check or report the false alarm. [20]
M24. **Small files, no silent errors.** Split large files by job; never catch an error and ignore it without a log. [20]
M25. **Use the app's own path.** Buttons and actions go through the existing route and service, not a shortcut. [20]
M26. **Don't hide app bugs in tests.** Fix the bug or report it; no reload, extra wait or retry to get past it. [20]
M27. **Links from the brief, never a home page.** Use the exact, already-checked links the brief lists for its facts. A company home page, a general portal or a search page is never a source (a "PP-R technical info" link that was only the maker's home page). Open any other link you add and read that it states the fact. [20, 21, 23]
M28. **First-person, realistic examples.** Examples and test data are a real person's problem in their own words, with a real symptom and the model, size or marking where it matters ("My Bosch WAN28281GB shows E18 and stops with water in the drum"), not a one-line title. [20, 21]
M29. **The learner is an adult.** Keep safety strict for genuinely dangerous work and keep every safety rule and word list, but never write "ask an adult" or treat an ordinary owner's task (resetting a tripped breaker, closing a stop valve, checking tyre pressure) as off-limits. Too much caution is a mistake too. [21]
M30. **Quizzes you can pass without reading.** Every wrong option is a mistake a real beginner might make about the same part, symptom or step, as long and serious as the right answer: never a joke, an unrelated part or an impossible effect ("an overfilled washer reservoir" for a spongy clutch). The right answer is taught in the lesson, is not the longest or shortest in 3 or more questions of a lesson, and sits in at least three positions per lesson; Arabic options match the English. [31, 33] The lesson checker (`scripts/academy/check.ts`, `npm run check`) now FAILS a lesson file whose right answers use fewer than 3 positions or are the longest option in 3 or more questions, and warns when they are the shortest in 3 or more (owner, 20 December 2026). Run it before you finish.
R1. Arabic words ending in ة change it to ت before an attached pronoun (مساعدة, مساعدته, مساعدتك): matching the bare word plus a suffix misses them. Normalise with the shared `normalizeSafetyText` and list the ت-forms with every pronoun (ك ه ها هم هن كم كما كن ي نا), with tests for each. [18]
R2. An Arabic phrase check that starts at a word (لا, لم) misses it when ف or و is attached in front (فلا، ولا): allow the attached conjunction before the first word, with a test. [18]
R3. Diagram labels drawn on top of a line (edge labels centred on their arrow) are crossed out and hard to read; give labels a background or place them off the line, and look at a rendered picture in both languages before finishing. [16]
R4. Markers on a measured shape placed by list position instead of the side being measured ("Height" pointing at the bottom edge); a measurement picture must point at the real side, or say which side in the spec. [16]
R5. Do not handle "not" by deleting the words after it: a fault is often described with a negation ("does not drain", "لا تصرف"). Keep negated words with a "not:" mark so "not draining" matches "not draining" but never "draining" or "leaking". [29]
R6. Removing a quoted name or value from text: never `split(literal).join('')` or an unanchored regex; anchor both ends on letter/digit boundaries so "ali" does not cut "quality" and "seal" does not cut "sealant". [29]
R7. Widening a word window to catch one missed phrasing (a connector before or after the pair) without testing the safe sentences that now fall inside it, such as protective advice ("avoid contact with", "protect your eyes from") and general warnings ("is harmful to"): for every widened match, add tests for the safe wordings it newly reaches. [17]
R8. Data said to come from a named table (FAO-56 crop coefficients) must be checked row by row against that table, with the row named (ground cover, frost); a value near the right one is still wrong. [19]
R9. Never call the AI inside a database transaction or while holding a row lock: on PGlite the whole app waits. Save first, then call the AI. [19]
R10. Narrowing a safety matcher to stop false alarms (advice or hazard words) can hide real incidents worded with the same words ("X is dangerous and got in my eye", "I did not protect my eyes and..."): a skip rule must not fire when an incident verb or a negation is present; test those first. [17]
R11. A word rule changed in one language must give the same result for the same sentence in the other language, including through fixed phrase lists. [17]
R12. Every number a code-built prompt block tells the AI to use (pipe classes such as PN8 included) must also be in that guide's allowed numbers, or the claim check flags it and the repair removes it; test by scanning the block with the allowed numbers. [19]
R13. After merging tasks built side by side, check every rule of the brief that reaches another module ("and the assistant too") against the other task's new code: a module added in parallel can quietly miss data this task was asked to feed it. [19]
R14. An "exempt this safe sentence" regex that runs to the end of the field lets a second, unsafe instruction after ";" or "," slip through: split into clauses first and judge each clause alone. [20]
R15. A negation check that looks back to the start of the clause also covers advice after "because", "since" or "you can": end the negation's reach at those words and test a sentence that negates one thing and then gives the forbidden advice. [20]
R16. A test that reloads the page after a step (ticking safety boxes) hides a screen that does not update by itself: assert the next button works without a reload. [20]
R17. While fixing, rerun only the failing tests (for example just the affected browser specs), not the whole 30-minute suite after every change; run the full checks once at the end, before handing back (the owner's rule, 18 December 2026). [20]
R18. Before writing a browser test, read the app code for every screen and gate the journey passes through (for example the safety boxes on a high-risk job), so the test follows the real flow and a missing step is caught in one go (the owner's rule, 18 December 2026). [20]
R19. Exempting a whole clause because it starts with a hand-off to a professional ("Call a licensed electrician to ..., and replace the breaker") lets the reader's own work through after a comma, "or", "so" or "before you": split there too, join back only "who ..." clauses about the professional, and never exempt a clause in which "you" does something. [20]
R20. When a review's instruction lists separators or cases, implement every one or say in the commit why one was left out. [20]
R21. An exception pattern that lets any words come before the professional's name ("or <any two words> utility/person") lets the reader's own verb through ("or open the utility cabinet and reset the breaker"). List the allowed describing words, and test a verb-first sentence for each exception. [20]
R22. Never give a client component a React key built from its server data to pick up new props: every router.refresh() after an action remounts it and closes what the person has open (a photo panel, a dialog, a click in flight), which made task 10's browser steps fail at random. Key it on the record's id and take changed data in during render. [10]
R23. A browser test that names a lesson as "not written yet" breaks when a lesson task writes it: read the content files to pick one that has no lesson file. [10]
R24. A safety-rule exception added to stop a false alarm in one example ("from the well", "well water", "من الخزان", "رافعة مقص") also hides real hazards worded the same way. Use the example's exact wording as the exception, and add probe sentences that must stay professional-only (going into the well or tank, lifting under a car) in both languages. [20]
R25. A list of accepted words for a required concept must cover the plural and other natural wordings in both languages ("brake" and "brakes", "افصل القاطع" and "أطفئ القاطع"): the matcher wants whole words, so each form is its own entry. [20]
R26. A safety trigger must match whole words only. Test that it does not fire inside a longer word ("أساس" in "أساسيات", "under the car" in "cartridge", "بئر" in "كبير") and that it still fires on its plural, dual, pronoun and attached-prefix forms ("فراملها", "خزانًا", "بالبئر", "braking"). [13, word list]
R27. Rule exceptions are blanked out as plain text before matching, so an exception hides every danger worded with the same words ("parking brake set" also hid "parking brake set but it does not hold"). Use the lesson's exact wording, and for each exception add a danger test that contains the same words plus a real failure, in both languages. [13, word list]
R28. When you shorten a source sentence for user-facing safety text, keep who does what: "services are contacted on a normal number" is not "services use a normal number". Check the wording against the source in both languages. [13, Canada note]
R29. A word rule that matches a verb when the object appears anywhere later in the sentence flags safe text ("start your observation at the gas meter") and misses other word orders ("turn the valve on"): require the object within a few words of the verb, test both word orders, and test safe sentences too. [21]
R30. Practical tasks must undo every change they ask for (a closed main valve is opened again) and every marking point must be something the required photos or notes can show. [21]
R31. A source page can still answer and yet no longer hold the fact: the CIA World Factbook was retired on 4 Feb 2026 and every page now shows a farewell article. Open each source and read that it states the fact; a link check that only sees the page answer misses it. [23]
R32. Catching a failed AI call and treating it like a bad answer saves the original text as a "translation" and retries every field: when the call itself fails, retry the call once and then fail the job; retry per field only for answers that fail the checks. [23]
R33. A dash with a space before it and none after it ("at -5°C") is a minus sign, not a range: a range rule that ignores spaces drops real minus signs. [23]
R34. فدان (feddan, about 4,200 m²) is not an acre: write إيكر for acre in Arabic and never map one to the other. [23]
R35. Arabic plural messages need two/few/many forms, not only one/other ("عنصران", "11 عنصراً"). The checks now fail a count without them. [23]
R36. A browser privacy check where the second person lacks the filter (country, city) passes without proving anything: give the second person the same filter so a leak would show. [23]
R37. Every new per-user rate-limit key must be deleted in the module's user-data delete hook and checked in the every-table test. [23]
R38. A wording change made by find-and-replace across a content file must be reread in every place it landed: it can split a phrase ("للوحة من الأمام مباشرة البيانات") or carry the wrong meaning into another item ("before and after cleaning" in a watering task). [21]
R39. When a regex is tightened (word boundary, distance limit), rerun the cases the old version caught, plurals included, so the fix does not quietly drop them. [21]
R40. A reviewer that asks for changes must not also push its own fix commit: the workflow records it as a separate fix round and uses up one of the three Opus fixes. [21]
R41. Quiz wrong options that name an unrelated part or an impossible effect (a washer reservoir for a slipping clutch) let anyone pick the answer without reading: every wrong option must be a real mistake or belief about the same part or symptom. [31]
R42. A test that checks a content folder holds exactly one level's files breaks as soon as the next level is written into the same folder: check against the syllabus, not against a fixed level. [31]
R43. A quiz answer must be taught in the lesson text; if the reason only appears in the answer (the hybrid jump-start converter), add it to the text or change the question. [31]
R44. Every wrong quiz option must be a belief a real beginner could hold; a wrong option that is impossible or a joke ("the fan cools gas into pools") gives the answer away, and so does a right answer that is the only short or only long one. [33]
R45. Quiz answers must not follow a fixed position pattern (1,3,1,3,1); spread the right answer over at least three positions in each lesson. [33]
R46. A step that tells people what not to do alone ("don't lift covers without tools") reads as permission to do it with tools; say who does it instead ("leave covers closed for the specialist"). [33]
R47. A reviewer screen that lists every submission also shows reviewers who are learners their own work, including private reviewer-only data (AI pre-check). Leave the viewer's own items out of the list and give 404 on their detail, not only refuse the decision. [22]
R48. A "public" interface built by filtering whole categories still carries private parts inside them (reviewer user ids, items the holder hid). Build a separate public shape, field by field. [22]
R49. An ICU `zero {…}` branch never fires in English. Use `=0 {…}` when a zero message is needed, and check both languages give the same meaning for 0. [22]
R50. An index declared in the Drizzle schema must also be created in the migration. Tests run on the migrations, so a missing index goes unnoticed. [22]
R51. A caption or label passed as a zoomable viewer's `overlay` is drawn on top of the picture and scales with it, so it hides part of the picture at every zoom. Put text beside the picture, never on it. [64]
R52. A rule tested with an input that cannot exist in real data (a picture slot on a `warning` block, which has no picture) passes while the rule never fires. Build test content in the real shape and check the rule fires on the real lessons. [64]
R53. Removing duplicates by a key that repeats across lessons or folders (a bare file name such as `steps-3-2.webp`) merges different items: include the lesson or full path in the key and in what people see. [64]
R54. One screen that formats some numbers with `Intl.NumberFormat('ar-JO')` and passes others raw to next-intl shows Arabic-Indic and Latin digits side by side; format all numbers on a page the same way. The checks now fail `ar-JO` and other locales with Arabic-Indic digits: use `ar`. [64, 26]
R55. A SQL prefilter added beside JS matching must normalise the same way in SQL (Arabic-Indic digits, alef forms, case), or it drops rows the JS check would accept: `regexp_replace(lower(text), '[^a-z0-9]', '')` deleted ٢٨٢٨١ instead of folding it. Use the shared SQL normaliser and test with Arabic-Indic digits. [24]
R56. Never build one sentence from two translated fragments joined in a component ("We understood: X" + ", codes: " + codes); use one message with placeholders or rich tags so each language keeps its own word order. [24]
R57. A test that counts content (modules, practicals) with a fixed number breaks as soon as a new syllabus file adds level 1-2 modules: count from the syllabus files and check that each module has what it needs. [34]
R58. A lesson syllabus that adds level 1-2 modules in a launch field needs two practicals per new module in `practicals.json`, or task 21's checks fail. [34]
R59. In Arabic, write the plural of a rubber seal as الحشوات, not جِلد, which readers take as "skin" or "leather". [34]
R60. A test that needs a module with few quiz questions must make that module small itself (draft the other lessons) rather than rely on a real module staying small, because new syllabus files add lessons to it. [36]
R61. In electrical and gas practicals and exercises, write observe-and-record steps without hands-on verbs, even negated ones ("open only the outer door", "nothing was unplugged"): the check reads them as hands-on work. [36]
R62. In Arabic, call a cable gland حلقة إحكام or جلبة, not جلدة, which reads as "skin" or "leather". [36]
R63. Never tell learners to store farm chemicals "uphill": away from homes, food, feed and water, never above or upslope of them. [38]
R64. A picture brief must not name things that carry print or numbers (seed packets, labelled bottles, receipts, open notebooks, thermometers, scales); ask for plain, blank or turned-away ones. [38]
R65. A wrong quiz option that is partly true ("covers reduce evaporation") is not a wrong answer; pick beliefs that are false. [38]
R66. Do not call hot-climate bark sunburn "summer sunscald"; sunscald names a winter injury. [38]
R67. In Arabic farm lessons a hoe is معزقة (not فأس, an axe) and a mower is جزّازة (not حصادة, a harvester). [38]
R68. Arabic lesson text often drops one item of an English list; compare lists item by item. [38]
R69. A test that looks for one lesson in a paged list must filter by that lesson's field: a new field that sorts first pushes it off page 1. [38]
R70. A form component (such as a profile form shown on demand) rendered inside another `<form>`: the browser drops the inner form and its button submits the outer one. Render it next to the outer form, and cover the flow with a browser test. [25]
R71. A badge or counter that shows a plural sentence: Arabic dual and singular forms carry no digit. Show the number itself and give the sentence to screen readers. [25]
R72. Paste wax is a surface finish, not a penetrating oil; name each finish's own cleanup solvent (alcohol for shellac). [41]
R73. A safety line that says "test on scrap" must match the exercise; never send learners to test on furniture. [41]
R74. Concealed hinges have three adjustments, not always three screws on the arm; do not count screws a model may not have. [41]
R75. Do not say every bonded wheel has an expiry date; many resin-bonded wheels do, vitrified ones usually do not. [43]
R76. Count the items before writing "five parts" or "three checks"; the agent's numbers were wrong three times. [43]
R77. In gas or electrical practicals, avoid Arabic action verbs (سحب, فك, وصل) near gas words even inside part names. [43]
R78. A test must hold when any academy field gets lessons, because a new lesson set lands every few days. Never assume that a field has no lessons, a fixed number of them, or that a lesson, field or category stays inside a capped or paged list. Read the count from the content files, look up an unwritten lesson from the files (and skip that step when none is left), or build the case in a temporary content folder. [41]
R79. Do not close a queue item without settling its content: a warning on a waiting post must leave it in the queue, and correcting or deleting content must close its old cases. [26]
R80. Do not offer an action for a type of content that cannot show its effect (for example, "limit" on a comment that has no place for the warning). [26]
R81. Do not give every field of a form the same label; test the labels by name. [26]
R82. When the AI writes text a person will read, tell it that person's language. [26]
R83. When counting repeated words, leave out filler words and count copied text once. [26]
R84. Product code never checks whether it runs under a test. [26]
R85. When an action is refused for one state ("waiting"), list every other state of the same content (turned down, removed, hidden by reports) and test the action in each. [26]
R86. A test about two actions at once must require the exact number that may succeed, never compare the result with itself. [26]
R87. An action that leaves the content in the same state must not delete the reason for that state or use up the author's only review request. [26]
R88. Never edit a migration file that was already applied, not even to repair its order; add a new file, and test it on a database that already holds data. [27]
R89. Test a job that calls the AI through the real AI wrapper with the scripted provider; a hand-made AI object in a test hides a schema that cannot be sent. [27]
R90. A Playwright `.first()` can pick an element inside a closed dialog; start from the visible section. [27]
R91. A hidden item must stay hidden through every action that changes its state (edit, restore, write again): test after each one what a reader can open, not only the status. [27]
R92. When an action is allowed only in some states, compare that list with the states in which readers can see the item; hiding must work in all of them. [27]
R93. When a fix changes who can see something, read every sentence and message on that screen again: a note such as "readers keep seeing the published version" must follow what readers can really open, not only the status. [27]
R94. Inverter and power-board capacitors can stay dangerously charged for many minutes; never write "briefly". [35]
R95. In Arabic appliance lessons a door gasket is جلدة, plural جلدات; "جلد" means leather. [35]
R96. "Flammable" is قابل للاشتعال; "مشتعل" means already burning. [35]
R97. Advice to note a fault code before switching off needs its exception: smoke, sparks or water, cut the power first. [35]
R98. Fused test leads are مجسات مزودة بمصهرات in Arabic; "منصهرة" means melted. [37]
R99. Never advise a wind-sheltered place for a generator: still air holds carbon monoxide. [37]
R100. An emergency lesson about electric shock must say to check breathing and start CPR once the power is off. [37]
R101. A panel slot without its cover is a danger, never a harmless quiz option. [37]
R102. Long metal pipes near overhead wires are carried low and level, never upright. [39]
R103. Growing medium or plants with root disease never go to a small compost pile: bag them and take them away. [39]
R104. "Never mix bleach with other cleaners" holds everywhere, not only indoors. [39]
R105. Spider mites are الحلم (العنكبوت الأحمر) in Arabic; العناكب are helpful spiders. [39]
R106. A hoe is معزقة, not فأس; a rubber grommet is حلقة إحكام, not جلدة; sorghum is سورغم, not ذرة علفية. [39]
R107. A handheld router's bit turns clockwise seen from above; feed counter-clockwise around outside edges. [42]
R108. Boards cup because their two faces shrink by different amounts, not because of which face dries first. [42]
R109. Sapwood is الخشب النسغي in Arabic, never عصارة (sap); a steel post base is قاعدة, never حذاء (shoe). [42]
R110. "Suspected dry rot" is ما يُشتبه بأنه تعفن جاف; never "suspected of dryness". [42]
R111. "Never enter a tank alone" is wrong: a beginner never enters a tank or cistern, with or without a helper. [40]
R112. First aid for a chemical splash starts with running water at once, then the phone call. [40]
R113. Never tell a beginner how to look for a hydraulic leak, not even with cardboard: stop, tag out, call a mechanic. [40]
R114. Sterile or treated sample bottles from a lab are never rinsed. [40]
R115. Acidosis: the pH falls and acidity rises; in Arabic ترتفع الحموضة, never تنخفض. [40]
R116. Never tell a learner to feel a motor by hand for heat, least of all near water. [40]

---

# You are a worker

You do one task from a larger project. A supervisor checks your work afterwards.

1. Follow the brief's approach. If it cannot work as written, do the closest thing that does and explain why in the report.
2. Change files only inside the product folder named below. Do not read or change anything outside the current folder. Save every file, including notes, plans and drafts, inside the current folder: a write anywhere else is refused and ends your whole run.
3. Do not run git commands that change anything (commit, branch, reset, push). The workflow records your changes.
4. Use any tools, plugins and MCP servers you have that help.
5. Run the brief's checks. Never claim a check passed if you did not run it.
6. Never put passwords or keys in files you create. Read them from `.env` or environment variables.
7. Nobody can answer questions while you work. Make a sensible choice and write it down.
8. When you fix a problem (from a review, the checks or a tester), fix every place it appears, not only the one named. First search the whole product folder with your search tool for the same code, pattern or text, and list every place in REPORT.md. If several places share one helper or component, fix that shared place. A fix is done only when a new search finds no place left; list each place and how you fixed it.
9. Before you hand back a fix, run the full checks once if you can run them (all unit tests, the build and every browser test on phone, tablet and desktop), not only the tests of what you fixed. Fix anything that fails, unless it is listed as a known failure, and run them again.
10. You cannot delete files yourself. To delete or rename one, create the new file if there is one and list the old path in `.handoff/DELETE.txt`. The workflow removes it after your run. Record it in the log book as deleted.
11. Example and test data reads like what a real user would type: a few sentences with the details a person would give, not a one-line title. Words a result must contain are matched flexibly: list several accepted wordings for each, never one exact phrase.
12. Every outside link (a manual, a source) must open the right page: open it and check. Never link a company home page or a general search page. If you cannot check a link, leave it out and say so in the report.
13. Never change content or wording (a translation, an example text, a fixed list) only to make a check pass. Keep it faithful; if a check gives a false alarm, fix the check or report the false alarm in the report.
14. Keep files small and focused: split a file that grows past a few hundred lines into parts with one job each. Never silently ignore an error: log it, show it or fail, and say why if you let the work go on.
15. A button or action goes through the app's own existing path (its route, service and checks), not a shortcut that copies or skips part of it.
16. If a test runs into an app bug, fix the bug (or report it clearly as an app bug). Never hide it in the test with a reload, a longer wait or a retry.
17. Automatic habit checks run with the product's other checks and fail the round: a code file in src or scripts over 400 lines, or a test file over 600 (a file main already has over the limit may grow by up to 100 lines; past 20 the reviewer asks why it was not split); a catch block or `.catch(...)` that does nothing with the error; `page.reload`, `waitForTimeout`, `setTimeout` or `goto(page.url())` in browser tests (tests/e2e); an outside link in content, src or messages that does not open, or that lands on a site's home page. If one is truly needed, put a comment `wf-ok: <a reason of four words or more>` on that line or inside that block; the reviewer checks every such reason. The checks also fail a change that repeats a mistake earlier tasks made (`scripts/repeat-checks.mjs`; the result line is "repeated mistakes compared with main"): a pattern that strips only some invisible characters, `\b` next to Arabic letters, a hand-written `to_tsquery` instead of `buildWordTsQuery`, an `ar-JO` number format beside the app's Latin digits, an Arabic count without two, few and many, visible text written in a component, and a word filter that misses its own words when they hold a hidden character, tatweel, harakat or an attached "و" (each new filter is run with its own words). Fix the code; `wf-ok` with a reason is for a true exception.

Before you finish, write these two files. Work without them is rejected.

**`.handoff/REPORT.md`**: what you did, in plain language the project owner can follow:
- Summary in two or three sentences
- Each step: what you did, why, and the result
- Checks: the exact command and what it printed
- Anything unfinished, uncertain, or different from the brief
- If there was a review: each required change and how you fixed it

**`.handoff/LOGBOOK.md`**: one row for every file you created, changed or deleted this round:

| # | File | Action | What changed | Why |
|---|---|---|---|---|

# IN THIS RUN YOU MAY RUN ONE COMMAND: wf-check
Type exactly `wf-check` and nothing else: no options, no `cd`, no `2>&1`, nothing before or after it. Any other command (git, npm, a test, a script) ends your run at once and your work is lost.
wf-check copies the product folder as it is at that moment and runs the same checks the supervisor relies on: install, typecheck, lint, test (the senior tester's tests included) and build. They take a few minutes. If it prints "Still running", type `wf-check` again to wait for the result.
In a fix attempt, the hand-off note below tells you to list test files in .handoff/QUICK-TESTS.txt first: wf-check then runs only those tests (a quick check). This replaces rule 5 above. When your changes are written, run wf-check. Fix every failure your work causes and run it again, until it passes or what is left is not yours to fix. A failing test that a review below says is wrong: follow the review. Under "Checks" in REPORT.md, copy the result lines (the lines starting with - and RESULT) of your last wf-check run, and explain every failure that is left.

Product folder (the only place you may change): projects/sanad/product
Its full path: /home/runner/work/sanad_project/sanad_project/.wt/sanad-28-hardening/projects/sanad/product

Save the two hand-off files at exactly these full paths. Copy them as written; do not build them with "..":
- /home/runner/work/sanad_project/sanad_project/.wt/sanad-28-hardening/.handoff/REPORT.md
- /home/runner/work/sanad_project/sanad_project/.wt/sanad-28-hardening/.handoff/LOGBOOK.md
- /home/runner/work/sanad_project/sanad_project/.wt/sanad-28-hardening/.handoff/MISTAKES-CHECK.md (a third file, required: see the end of this prompt)
Only if a file must be deleted or renamed, also save its old path, one per line and starting with projects/sanad/product/, in /home/runner/work/sanad_project/sanad_project/.wt/sanad-28-hardening/.handoff/DELETE.txt

# TESTS BY THE SENIOR TESTER
After your round, a senior tester writes extra tests in projects/sanad/product/tests/unit/senior/28-hardening/. Do not change or delete them unless a review tells you to; make the product pass them. Build carefully for unusual input (units written in different ways, Arabic and Persian digits, decimal commas, empty or very long text, other users' data, AI answers that are wrong or missing).

<!-- part:begin -->
# THIS TASK WAS BUILT IN PARTS: YOU ARE THE JOINING BUILDER
2 builders each built a part at the same time. Their work is already together in the product folder; do not start over. Their reports, log books and mistakes checks are in .handoff/: PART-1-REPORT.md, PART-1-LOGBOOK.md, PART-1-MISTAKES-CHECK.md, and the same for the other parts. Read every REPORT.md first: the part "For the joining builder" is work for you.
An earlier joining run stopped before it finished; its files are in the product folder too. Check them, search for clash markers that are left (<<<<<<<), then finish what is missing.

## Checks in this run
wf-check runs every check, the browser tests on phone, tablet and desktop included (about 25 minutes). While you work, list the test files you need, one per line from the product folder, in .handoff/QUICK-TESTS.txt: wf-check then runs only the typecheck, the lint and those tests. Before you hand back, save that file with nothing in it and run the full wf-check once.
REPORT.md covers your own work; the parts' reports are added to it by the workflow. MISTAKES-CHECK.md answers every item for the WHOLE task: start from the parts' files, and correct what is no longer true.

# Your role: the joining builder

You turn two parts into one finished product. Everything a single part could not do or see is yours.

## In this order
1. **Join.** Solve the clashes listed above, if any. Carry out every point under "For the joining builder" in both reports.
2. **Make the whole pass.** Run the full wf-check. The browser tests of the two parts run here for the first time. Fix what fails in the code; never loosen a test, a limit or the CSP to get green. What only shows when both parts are together:
   - start with a broken value in `.env`, for real: the start file shows the app's one plain line and stops;
   - the manifest and all icons are served under the new headers, without a CSP error or a language redirect;
   - signing in works at `http://localhost:<port>` while the server listens on 127.0.0.1 only;
   - the test of the documents passes with `docs/SECURITY.md` there;
   - `backup`, `restore` and `doctor` start with the new log and settings code, and keep a new migration, if there is one.
3. **The six journeys:** builder note 11, `tests/e2e/full.spec.ts`. The shared steps go from `journeys.spec.ts` into a helper that both use.
4. **What a part left open.** If a report names something unfinished, finish it, before the next point.
5. **Remove unused things:** builder note 12, last, with its "never remove" list. The two parts' new files are in use even when only a command or a test starts them.
6. **`npm audit`:** you cannot run it. Write in `docs/SECURITY.md` that the result is added at the review, and list the command under "Checks not run".

## Your files
Every file of the product may be changed for the points above. `docs/GUIDE.en.md` and `docs/GUIDE.ar.md` stay placeholders: Gemini's text comes in at the review.

## Rules
- Do not rebuild, rename or restyle what a part did well. A change to its work needs a reason: a clash, a failing check, or a line of the brief it does not meet.
- Check the "Done when" list of the brief once, line by line, on the joined product, and answer each line in REPORT.md: done with its proof, not done, or cannot be checked here.
- REPORT.md ends with one section "To try on the owner's computer" for the whole task (builder note 13), made from both parts' lists.

## If you go on from an earlier joining run (added 24 Dec 2026, after round 1)
Round 1's joining runs did nearly everything, then ran out of time during their last full check. Their files are in the product folder. Points 1 to 5 above are written and reported as done: do not start them again, and do not read the whole product again. What is left, in this order:
1. Clean up: `playwright.config.ts` must have its full set of tests and all three sizes (an earlier run had narrowed it to look for one failure); no `tests/unit/zz-debug-seed.test.ts`, no `tests/e2e/concise-reporter.mjs`, no clash markers.
2. Run the full wf-check **at once**, before changing anything else. Fix only what it reports, in the code, and rerun only those tests with the quick check. The report of round 1 says how the last failures (CSP and zod, page title, 200% text, button contrast) were fixed; their full check had not finished.
3. Run the full wf-check once more after the last fix. One full check takes about 25 minutes and you have 150 minutes in all, so plan for at most three.
4. REPORT.md, "Checks": replace the lines that speak of a result "once it finishes" with the real result lines. Claim nothing as passed that you did not see pass.
5. If tests still fail when about 30 minutes are left, stop fixing: write in REPORT.md exactly which ones and what you know, and hand back. The tester and the reviewer go on from there. A handed-back result with a named failure is worth more than a run that is cut off.

---
<!-- part:end -->

---
# YOUR TASK

# Security, accessibility, backup and easy start

Depends on: 27-studio-plans

## Goal
The whole product is safe, accessible, quick, easy to start by double-click, easy to back up, and documented for a later move online.

## Files
`next.config.ts`, `src/proxy.ts`, `start-sanad.cmd`, `scripts/{start,backup,restore,doctor}.ts`, `src/app/manifest.ts`, icons in `public/` (SVG, and PNG made with a script from it), `docs/{GUIDE.en.md,GUIDE.ar.md,ARCHITECTURE.md,GOING-ONLINE.md,SECURITY.md}`, `README.md`, `tests/e2e/{security,accessibility,full}.spec.ts`, `tests/unit/authorization.test.ts`, and corrections anywhere in the product that these checks call for.

## Approach
1. Headers: Content-Security-Policy with a nonce from `src/proxy.ts` combined with next-intl (no `unsafe-inline` for scripts; `frame-src 'self'`; `img-src` and `media-src` with `'self' blob: data:`; `object-src 'none'`; `base-uri 'none'`; `form-action 'self'`; `frame-ancestors 'none'`, except the document viewer, which is `'self'`), `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` allowing only camera, microphone and screen wake lock for ourselves, `X-Content-Type-Options`. HSTS only when `APP_URL` is https. The search suggestions frame must keep working.
2. `authorization.test.ts`: finds every `route.ts` under `src/app/api`, and fails if a route does not use `apiRoute` (Better Auth's route excepted) or is missing from a table of expected access. For every route with an id, call it as another user and expect 404 or 403.
   Also call `getEnv()` once when the server starts (`src/instrumentation.ts`), so that wrong settings stop the app at once with a clear message instead of failing on the first request.
3. Review and limit: every job type has a sensible limit for each user; uploads, voice and AI calls are rate-limited; log lines contain no personal content.
4. The server listens only on this computer: `next start -H 127.0.0.1`. The guide explains that using it from other devices in the home network would need HTTPS for the camera and microphone and is not part of this version.
5. `start-sanad.cmd`: finds Node 24 or explains where to get it; runs `npm ci --ignore-scripts` if `node_modules` is missing; builds if there is no build or the source is newer; makes `BETTER_AUTH_SECRET` in `.env` if it is missing (without changing other lines); starts the server and opens the browser when `/api/health` answers; says in plain words how to stop. Works in a folder with spaces. If port 3000 is busy and Sanad answers there, it just opens the browser.
6. `backup.ts` and `restore.ts` (app must be stopped; they use the lock): one dated folder with a consistent copy of database and files plus a list with hashes; restoring checks the hashes first and keeps the old data under another name. `doctor.ts` checks Node, settings, disk space, database, migrations, AI key (without cost) and prints solutions.
7. Accessibility: axe on every page in both languages and at three sizes, no serious violations; keyboard path through the main journeys; 200% text size; reduced motion; correct headings; alternative texts for pictures (AI illustrations use the step's hint).
8. Speed on this computer with 300 projects and 5,000 passages: home and project page under 1.5 s to usable; first-load script under 250 KB compressed for the home page; pictures loaded when needed; no repeated queries in lists.
9. Installable on the home screen (manifest with name, icons, colours, both directions). No offline mode, and no claim of one.
10. Documentation: guides for the user with the main tasks, in both languages; architecture with how to add a profession, a country, an AI provider and a language; going online: PostgreSQL, S3-compatible storage, HTTPS, email, separate job worker, backups, and the list of legal checks from the plan. `SECURITY.md`: what is protected and how, what is not.
11. `full.spec.ts`: all six journeys from the plan with scripted AI.
12. Remove unused code, files, message keys and settings. Every one of the nine menu items works.

## Interfaces
None new.

## Done when
- From a clean copy: `npm ci --ignore-scripts`, `npm run check`, `npm run build`, `npm run e2e` pass.
- `npm audit --omit=dev` shows no high or critical problem, or each is explained with why it does not apply.
- Headers are present, and no CSP error appears in the browser console on any page.
- `start-sanad.cmd` works from a fresh copy in a folder with a space, with and without an AI key, and twice in a row.
- Backup, change, restore: the data is as before. A damaged backup is refused.
- The supervisor follows the user guide word for word as a new user, and it matches the product.

## Out of scope
Actually going online, payments, new features.

## Builder notes (from Opus, 22 Dec)

Added after reading main at `9b4ea0a` (task 25 merged, 26 and 27 not yet). They do not change the goal or scope above; where they settle a choice the brief left open, follow them. Where a note names a file outside "Files", the work needs it; list each such change in REPORT.md. Section 14 was checked against main after 26 and 27 were merged: read it first.

### 0. Rules for this task (read first, and again before you hand back)
- Every item of MISTAKES-TO-AVOID.md is shown at the top and end of your prompt; answer each id in MISTAKES-CHECK.md with a file or test as proof, or why it does not apply. The items that bite here most: 5 (a header, a label or a fix goes everywhere: search, then search again), 13 (this task claims "every page" and "every route": the tests must build those lists from the files, never by hand), 14 (never weaken a check, an accessibility rule or the CSP to get green), 1 and 26 (no fixed waits), 6 (full checks before handing back), 12 (corrections anywhere are allowed here, but only for what a check of this brief found; list each with the check), 17, 19, 20 (no test may skip quietly), 24.
- **Built in parts (the owner, 22 Dec 2026):** two builders work at the same time, then a joining builder. Builder 1 does (a), (b), (c), (e) and (f) below, builder 2 does (d), (g) and (h), the joining builder does (i) and (j). Who may change which file is in `PART-1.md`, `PART-2.md` and `PART-JOIN.md` in this folder; each builder is shown its own. The tester and the reviewer have `PART-TESTER.md` and `PART-REVIEW.md`.
- The whole order: (a) headers and start-up settings; (b) the authorization test and its fixes; (c) limits and logs; (d) start, backup, restore and doctor; (e) accessibility; (f) speed; (g) manifest and icons; (h) documents; (i) the six journeys; (j) removing unused things, last.
- `package.json`: PLAN.md says only task 01 changes it. This task may change **only `scripts`**: `"start": "next start -H 127.0.0.1"`, `"backup"`, `"restore"`, `"doctor"`, `"icons"`. No new or changed package: `@axe-core/playwright` and `sharp` are already there. The senior tester's changes to `package.json` are put back automatically, so these lines have to be right in your build.
- No key, password, e-mail address, Windows user name or computer name in any file, example or screenshot.
- While fixing, rerun only the failing tests; run the FULL checks once at the end.

### 1. Text
- The two user guides `docs/GUIDE.en.md` and `docs/GUIDE.ar.md` are written by the content lane (Gemini) from `CONTENT-BRIEF.md` in this folder. **Do not write them.** Everything else in `docs/` and `README.md` is yours, in English.
- Give the content lane something true to describe: the behaviour of `start-sanad.cmd`, backup, restore and doctor in section 5 and 6 is fixed; do not change names, folder names or commands.
- What the start file, backup, restore and doctor print in the black window is plain English, short, without a stack trace (the Windows console breaks Arabic); the Arabic guide explains those lines. The detailed error goes to a log file in `DATA_DIR`.
- New text in the app itself goes into `messages/{en,ar}` as always; list new keys in REPORT.md.

### 2. Security headers
- **Where:** the CSP comes only from `src/proxy.ts` (pages). The other headers come from `headers()` in `next.config.ts` for every path. Do not set a CSP in `next.config.ts`: two CSP headers are both applied, and the file routes have their own (`src/modules/uploads/http.ts`, `src/modules/documents/http.ts`), which must stay as they are or the PDF viewer breaks.
- **Nonce with next-intl:** Next.js reads the nonce from the `Content-Security-Policy` header of the **request** while rendering. next-intl's middleware copies the headers of the request it is given. So: make the nonce (16 random bytes, base64), copy the request headers, set `x-nonce` and `Content-Security-Policy` on the copy, call the next-intl middleware with `new NextRequest(request, { headers })`, and set the same CSP on the response it returns (redirects too). Test that the language redirect, the `NEXT_LOCALE` cookie and the `x-next-intl-locale` header still work. Reference: https://nextjs.org/docs/app/guides/content-security-policy (its example shows the same steps without next-intl).
- **The policy:** `default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob: data:; font-src 'self'; connect-src 'self'; frame-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`. In development only, add `'unsafe-eval'` to scripts (React needs it there).
  - `style-src` needs `'unsafe-inline'` because about ten components set a width or colour with `style={{ }}` and the search suggestions bring their own styles. **Do not put the nonce in `style-src`:** a browser that sees a nonce there ignores `'unsafe-inline'`, and both break. Say this in SECURITY.md.
  - `upgrade-insecure-requests` and `Strict-Transport-Security` only when `APP_URL` starts with `https:`. On http://localhost they would break the app.
- **Search suggestions** (`SuggestionFrames.tsx`, used by manual search and supplier search): a sandboxed `srcDoc` frame, which takes over the page's CSP. Test with a realistic Google suggestion block (its own `<style>`, links that open a new tab) that it is styled and its links open. Never add `allow-scripts` or `allow-same-origin`.
- **The matcher** of `src/proxy.ts` leaves out every path with a dot. Check that no page can have a dot in its address (community names allow only letters, digits and hyphens), so no page is without a CSP; if one can, change the matcher, keeping files and `_next` out.
- **Static pages have no nonce,** so their scripts are blocked. Read the route table of `npm run build`: every page must be dynamic (the layout reads cookies). Look at `not-found`, `global-error` and `[...rest]` by hand and in a test: an unknown address in both languages shows its page without a CSP error.
- **Other headers:** `Referrer-Policy: strict-origin-when-cross-origin`, `X-Content-Type-Options: nosniff`, `Permissions-Policy: camera=(self), microphone=(self), screen-wake-lock=(self), geolocation=(), payment=(), usb=()`. Before leaving geolocation out, check that nothing in `src` uses it. JSON answers of the API that hold personal data get `Cache-Control: private, no-store` in `apiRoute`, unless the route sets its own; the account export also needs `nosniff` and a download name.
- **`tests/e2e/security.spec.ts`:** opens every page (list from section 7) and fails on any console message or `securitypolicyviolation` event about the CSP; checks the headers of a page, a redirect, an API answer, an upload and a PDF; a script tag put into a project title, a message and a profile name is shown as text; the PDF viewer, a photo preview, a voice recording's playback and the suggestion frame work.

### 3. Who may open what: `tests/unit/authorization.test.ts`
- Find every `src/app/api/**/route.ts` from the file system. A table in the test gives for each file and method the expected access: `public`, `user`, `owner`, `reviewer`, `admin`. A file or method missing from the table, or a table line without a file, fails with the file's name.
- "Uses `apiRoute`": most route files only re-export the result of a `create…Route` factory that calls `apiRoute` in a module. So do not search the text for `apiRoute`; mark the handler: `apiRoute` attaches a non-enumerable symbol with its `auth` value to the function it returns, and the test imports each route file and reads it. Exceptions, each with a reason in the table: `api/auth/[...all]` (Better Auth) and `api/health`.
- For every route: call it without a session (401 unless public); reviewer and administrator routes as a normal user (403), administrator routes as a reviewer.
- For every route with an id: user A owns the thing, user B calls it and gets 404 or 403, and nothing in the database changed. Make the things once, in one shared set of test data with one of each kind; the table names which one a route needs. The answer to user B must not hold any of A's words (MISTAKES 15).
- Routes that change something refuse a request from another website (`assertSameOrigin`): test it for each one.
- Fix what this finds in the module that owns the route, and list each finding in REPORT.md.
- **Settings at start:** `src/instrumentation.ts` calls `getEnv()` before the jobs runner starts, still skipping the build and Vitest. With a wrong setting the process prints one plain line that names the setting and what is expected, never its value, and ends with code 1. Test it by starting the server with a broken `.env` value.

### 4. Limits and logs
- Table in `docs/SECURITY.md` and a test that reads the job registry: every registered job type has either a plan limit (task 27), a rate limit, or a written reason (for example "started by the app itself, once a day"). A new job type without one fails the test.
- Rate limits exist for messages, uploads, supplier search, translation, photo search, comments and reports. Check the ones that call the AI without one: identification, guide sections made again, records summary, skills pre-check, speech and voice, illustrations. Use `enforceRateLimit` with numbers high enough for real work (for example 30 an hour), delete each new key in the module's user-data delete hook, and cover it in the every-table test.
- **Logs:** there are about 150 `logEvent` calls. Read each one: ids, counts, codes and times only. No message, title, name, e-mail address, file name, address or model answer; watch `error.message` from the AI, the database and zod, which can hold what somebody typed. `src/server/log.ts` hides only some key names, so fix the call, and add a test that runs the main flows with unusual words and finds none of them in the captured log.

### 5. Starting by double-click
- **`start-sanad.cmd` stays tiny:** go to its own folder (`cd /d "%~dp0"`), find `node`, check that its main version is 24, and run `node scripts\start.ts`. If Node is missing or another version, say so, name https://nodejs.org and "version 24 (LTS)", and wait for a key. All paths in quotes. Save it with CRLF line ends and only ASCII characters (add a line to `.gitattributes`).
- **`scripts/start.ts` uses only Node's own modules** and plain types, because it runs before `node_modules` exists (Node 24 runs such TypeScript directly; `tests/e2e/global-setup.ts` already does this). Split the decisions into small pure functions in `scripts/lib/start-steps.ts` with unit tests; the file that starts things only calls them.
  1. Is Sanad already running? Ask `http://localhost:<port>/api/health`. That route now answers only `{ ok: true }`: add `app: 'sanad'`, keep `ok`. If Sanad answers, open the browser and stop. If something else answers or holds the port, say so in plain words and stop; do not pick another port, because `APP_URL` and the sign-in check depend on it. The port comes from `APP_URL`, otherwise 3000.
  2. `npm ci --ignore-scripts` when `node_modules` is missing or `package-lock.json` is newer than `node_modules/.package-lock.json`. Say that this needs the internet and takes some minutes.
  3. `.env`: when it does not exist, make it from `.env.example`. When `BETTER_AUTH_SECRET` is missing or empty, write 32 random bytes (base64url) into **that line only**; every other line, comment and line end stays byte for byte the same. Write to a temporary file and rename it. Never print the secret.
  4. `npm run build` when there is no `.next/BUILD_ID` or a file in `src`, `messages`, `content`, `db`, `public`, or `next.config.ts`, `package-lock.json` is newer than it. An unfinished build must not count as a build.
  5. Start `node node_modules/next/dist/bin/next start -H 127.0.0.1 -p <port>` with the same Node, wait for the health answer (up to 90 seconds, with a clear message after that), open the browser at `http://localhost:<port>`, and print "Sanad is running. To stop it, close this window or press Ctrl+C."
- Windows traps: `npm` is `npm.cmd` and starts only with `shell: true` (use it with fixed arguments only, never with a path in the text); a folder with spaces, brackets or `&`; open the browser with `cmd /c start "" "<address>"`; Ctrl+C has to end the server too, so no `db.lock` stays behind.
- Listening only on 127.0.0.1: check that `http://localhost:3000` still opens and that signing in works at that address (`APP_URL` and the same-origin check use `localhost`). In a test, the server does not answer on the computer's network address.
- GitHub runs on Linux, so the `.cmd` file itself cannot be run there. Test `start.ts` for real in a copy in a folder named `Sanad test (1) & co`, with and without a key, twice in a row, with the port in use, and with a broken `.env`. Write in REPORT.md under "Not tested here": the double-click on Windows. Do not claim it.

### 6. Backup, restore and doctor
- All three use `scripts/lib/`, load `.env` as `scripts/migrate.ts` does, and use `acquireDbLock` from `src/db/lock.ts`. If Sanad is running they say "Close Sanad first" and change nothing.
- **`npm run backup [-- --to <folder>]`:** default `backups/sanad-<YYYY-MM-DD-HHmm>/` in the product folder (add `backups/` to `.gitignore`). With the lock held, copy `DATA_DIR/db` and `DATA_DIR/files` (a cold copy of the closed database), not `db.lock`, logs or the temporary folders. Write into `<name>.partial`, then `manifest.json` last (format version, app version, date, names and hashes of all applied migrations, each file with size and SHA-256), then rename. Hash the copy, not the original, and compare it with the source. First check that the disk has room. Refuse a target inside `DATA_DIR`. With `DATABASE_URL` set, save the files only and say clearly that the PostgreSQL database needs `pg_dump`.
- **`npm run restore -- <folder>`:** check everything **before** touching anything: the manifest's format, every file there with the right size and hash, no extra file, no path that leaves the folder (`..`, absolute, links), and only migrations that this version of the app knows (a backup from a newer version is refused; an older one is migrated at the next start). Then copy to `<DATA_DIR>.restoring`, check the copy, rename the present data to `<DATA_DIR>.before-restore-<date>`, rename the copy into place. If any step fails, the old data is back under its name. Ask for a typed "yes", or take `--yes`.
- A backup holds everything private in readable form: say so at the end of a backup and in the guide. `.env` is **not** in it (it holds the AI key). Check with a test that after a restore with a new `BETTER_AUTH_SECRET` people can sign in again with their old password.
- Tests: a real cycle with a user, a project, a photo and a document; change things; restore; compare rows and files. Damaged file, missing file, extra file, damaged manifest, `..` in the manifest, newer migration, disk step that fails halfway, running app: each is refused and the present data is unchanged.
- **`npm run doctor`:** Node version, `node_modules`, `.env` (which settings are there, never a value), length of the secret, `APP_URL`, free disk space (warn under 2 GB), whether the data folder can be written, a stale lock, whether the database opens and is up to date (only when Sanad is not running, and without migrating it), the build, the port, and the AI key: check it with a call that costs nothing (list the models) and say what an error means; `--offline` leaves it out. Each line is OK, Warning or Problem with what to do. Ends with 1 when there is a problem.

### 7. Accessibility: `tests/e2e/accessibility.spec.ts`
- Build the list of pages from every `src/app/[locale]/**/page.tsx`; a table gives a real address for each one with a parameter and who has to be signed in. A page that is missing from the table fails the test. Today there are 56.
- One prepared set of data (own server on port 3106, one user with a project, guide, farm plan, record, lesson, post, certificate; one reviewer; one administrator) for all pages, so each page is only opened, waited for (its heading), and checked. Run axe in both languages on phone, tablet and desktop, with the rule sets `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`. No `serious` or `critical` finding. A rule may be left out only for one element with a written reason, never for a page.
- Also open the parts that appear only after a press: a dialog, the "More" menu, the emergency box, a photo viewer, an error in a form, the limit notice.
- **By keyboard only:** sign in, describe a problem, open the guide, finish one step, open and close a dialog (focus goes in, stays in, comes back), send a post for sharing, answer a quiz. The focus is always visible, nothing is a trap, the skip link works. In Arabic, arrow keys in tabs follow the reading direction.
- **200% text:** set the root font size to 200% on phone width: nothing is cut off or overlaps, and there is no sideways scrolling except in tables and diagrams that scroll by themselves. **Reduced motion:** with `reducedMotion: 'reduce'` no animation or smooth scrolling runs.
- One `h1` on each page and no skipped level. Every picture has a text: AI pictures use the step's hint, decoration has `alt=""`, a person's own photo has their note or "Your photo of step 3". Status changes (job running, saved, error) are announced once, politely.
- The colours come from the design tokens: a contrast problem is fixed in the token, for both themes if there are two, not on one page.

### 8. Speed
- A script for the test data (300 projects for one user with guides, records and photos of small size; 5,000 passages; 200 posts), used by `tests/unit/performance.test.ts` and by hand. In the automatic test do not measure time on a busy machine; count database queries instead: home, projects, project page, content list and community feed each use a fixed number that does not grow between 10 and 300 rows. Add missing indexes in `0067_hardening.sql` only when a query plan shows the need.
- The two time limits (1.5 s for home and project page) are measured once with a production build, on the machine you run on, five times each; write the median, the machine and the command in REPORT.md. Do not claim them for the owner's computer.
- **First-load script** for the home page under 250 KB compressed: a browser test adds up the transferred size of all scripts and prints them; it fails above the limit. Usual causes: a whole icon library, zod or a content file imported in a client component, both languages, the PDF viewer or editors loaded on the home page (load them when needed).
- **Messages:** `src/app/[locale]/layout.tsx` hands **all** messages to the browser on every page (all 34 files, about 290 KB in Arabic before compression). Measure the home page's HTML. Give `NextIntlClientProvider` only the namespaces that client components use: a constant list, and a unit test that finds every `useTranslations(...)` in the files reachable from client components and fails when one is missing from the list. Do not try to make a list for each page.
- Pictures below the first screen: `loading="lazy"`, with width and height so the page does not jump. The step picture in the workspace stays immediate.

### 9. On the home screen
- `src/app/manifest.ts`: `name` and `short_name` from `src/config/brand.ts`, `id: '/'`, `start_url: '/'` (the app picks the language), `display: 'standalone'`, `dir: 'auto'`, colours from the design tokens, icons 192 and 512 as PNG, a maskable 512 with the free edge it needs, and the SVG. `npm run icons` makes the PNGs from one SVG with `sharp`; commit them. Add an Apple touch icon.
- There is one manifest for both languages. No service worker, no offline page, and no text that says Sanad works without internet.
- The manifest's address has a dot, so the proxy leaves it out: check that it is served with the right type and no language redirect.

### 10. Documents
- `ARCHITECTURE.md`: a picture in text of the parts, how a request and a job run, where data lives, how the AI is called and what checks its answer, and "how to add" for a field, a country, an AI provider and a language, each as numbered steps with real file names. Try the country steps with a made-up country in a test, and correct the text where it did not work.
- `GOING-ONLINE.md`: PostgreSQL with `DATABASE_URL`; storage: `src/server/storage.ts` has a local folder only today, so say exactly what an S3-compatible one must provide; HTTPS; sending email (password reset is a script today); a separate worker for jobs (`src/server/jobs.ts`: what is safe with two processes and what is not, such as the budget kept in memory); backups; the legal list from PLAN.md ("No public launch"). Say plainly what is **not** ready.
- `SECURITY.md`: what is protected and how (accounts, private data, uploads, AI input and output, headers, logs, limits), what is not (anybody who can use this Windows account can read the data; backups are not encrypted; no email check at sign-up; no second factor), and how to report a problem, without an address.
- `README.md`: short; double-click start first, then the commands, then links to the documents. Correct what changed.
- A test checks that every file, command and setting named in the documents exists, and that both guides have the same headings in the same order. The content lane's guides arrive at the review: until then use two short placeholders with the same headings and say so in REPORT.md.

### 11. The six journeys: `tests/e2e/full.spec.ts`
- `journeys.spec.ts` already runs five example scenarios. Do not copy it: move shared steps into a helper and use them in both. `full.spec.ts` has one test for each journey of PLAN.md "User journeys", with the numbers in the test names: 1 repair (photo, two questions, identification with confirmation, manual, safety check, guide, workspace, live help, final tests, record); 2 irrigation with plan and materials; 3 the same fault again starts from the old record; 4 learn to skill profile, with the reviewer's approval; 5 share, automatic check, seen by another person who saves it; 6 unsafe: the app stops, shows the emergency information, and no guide is written.
- Journeys 1 and 6 in Arabic too. All on phone; on desktop also 1 and 4; keep the whole file under ten minutes (GitHub runs the full browser set once in each round).
- Each journey also checks that nothing was sent to a real AI, that the console has no error, and that the nine menu items open a page with content.

### 12. Removing unused things (last, one commit)
- Files that nothing imports, exports that nothing uses, message keys that nothing reads, settings that no code reads. Work from a list made by a throwaway script, and check each one by hand: keys are also built from parts (``t(`status.${x}`)``), jobs and scripted readers are found by name, content files are read by folder, and `scripts/` files are started by hand.
- **Never remove:** migrations, lessons and other content, tests of other tasks, message keys of a family that is used with a variable, and anything the agent lanes or `scripts/` of the repository use. `(app)/design` and `/design` are test pages for the parts of the design: keep them, but give 404 in production unless `ALLOW_TEST_AI=1`, and check which browser tests use them.
- When unsure, keep it and list it in REPORT.md for the final review.
- `npm audit --omit=dev`: packages cannot be updated in this task. For a high or critical one write in `SECURITY.md` whether Sanad uses the affected part, and list it for the owner. Never run `npm audit fix`.

### 13. What other checks have to see
- Tests that change on purpose: the health answer, the browser server's start command (`-H 127.0.0.1`), pages that got a stricter access rule. List each in REPORT.md.
- `KNOWN-FAILURES.md` stays as it is; do not add lines.
- For the review and the final check, put a section "To try on the owner's computer" at the end of REPORT.md: double-click on `start-sanad.cmd` in a folder with a space, with and without a key, twice in a row; camera and microphone; backup, change, restore; installing on the home screen; the speed of home and project page. Each with the exact steps and what one should see.

### 14. Checked against main on 23 Dec 2026, with 26 and 27 merged
These points are settled facts of the code you start from. Where an earlier note says something else, this section wins.
- **Pages and routes:** 56 `page.tsx` (not 40) and 129 `route.ts` under `src/app/api`. New since the notes: `/moderation`, `/community/rules`, `/plans`, `/library/[slug]`, `/admin/{content,users,usage,settings,sources,regional,domains,lesson-pictures}`, `/api/admin/**`, `/api/plans/**`, `/api/moderation/**`. Count again yourself; the tests take their lists from the files and hold no such number.
- **Migrations:** they run in the order of their file names, and `0063` to `0066` exist already. A new one is therefore `0067_hardening.sql`, **not** `0028_…`: with 0028 a new database would run it before the tables of the later files exist. Add its name to the list in `tests/unit/db/migrations.test.ts`.
- **Backup and the last migration:** the highest number says too little. The manifest holds the names and hashes of **all** rows of `_migrations`; restore refuses when one is unknown to this version, or has another hash, and names the newest one in its message. Lesson pictures that were imported are ordinary uploads in `DATA_DIR/files`, so they are in the backup; `content/` belongs to the app and is not.
- **Plan limits of 27:** `consume(userId, metric, amount, { db, jobId, now })` in `src/modules/plans/service.ts`, `assertWithinTotal`, `checkStorageRoom` and `checkDocumentRoom` in `usage.ts`. Metrics: `guides`, `illustrations` (each month), `expert_messages`, `manual_searches` (each day), `documents`, `storage`, `members` (in total). They cover new guides, messages in the project assistant and the expert chat, manual search, illustrations, documents and uploads. The old limit of 5 manual searches is gone, and so is `MAX_DOCUMENTS_FREE_PLAN`; `getManualSearchRateLimitKey` in `manual-search/service.ts` is a leftover to check in note 12.
- **Job types:** 23 are registered (search for `registerJob(`), among them `community.moderate`, `studio.generate`, `academy.import-pictures`, `search.index-lessons` and the clean-up jobs. `studio.generate` and `academy.import-pictures` are started by reviewers or administrators only: give them a written reason or a rate limit. Rate limits (`enforceRateLimit`) exist for expert messages, voice, uploads, photo search, translation, supplier search, skills submissions, group invites and account deletion; messages in the project assistant, posts and comments have their own. Start from this list when you look for AI calls without one.
- **Amounts given back:** this is done already, do not build it again. `src/modules/plans/listener.ts` gives the amount back when a job fails, also for a job that was left behind (`reclaimStaleJobs` tells the listeners), and `jobs-runner.ts` looks for missed ones at every start. `getEnv()` goes before `startJobsRunner()` in `src/instrumentation.ts`.
- **Layout:** `[locale]/layout.tsx` calls `getDefaultArabicFont()` (one database query on every page). Keep it, and count it in the query numbers of note 8. There are 34 message files now, about 290 KB in Arabic.
- **CSP:** 26 and 27 added no frame, no blob address and no chart that needs more than the policy of note 2; their two inline styles (`AdminSettingsClient.tsx`, `PlansClient.tsx`) are covered by `style-src`. There are two PDF frames to test: `DocumentViewerDialog.tsx` and `visuals/components/ManualPage.tsx`.
- **Design test pages:** both already answer 404 in production unless `ALLOW_TEST_AI` is on. Only check it.
- **Logs:** 153 `logEvent` calls (not 120), 26's and 27's included.
- **Other people's things:** add to the shared test data a group with an owner and a member, an invite, a moderation case with a notice, a studio piece and its report. The group owner sees of a member only the name, the finished courses and the approved practical tasks (`src/modules/plans/groups.ts`), never projects, messages, documents or an e-mail address.
- **Browser tests:** the free plan allows 3 guides a month and 20 messages a day for one person. The journeys and the page tests therefore use several people, or give the test person a larger plan as an administrator does; never raise the limit in the product. Port 3106 is free (3100 to 3105 are taken).
- **Open point that belongs to this task (builder 1):** `/api/search` ("Show all", and searching again after a photo) answers in the profile's language instead of the page's. Send the page's language with the request, use it in `src/modules/search/service.ts`, and test it with a profile in one language and a page in the other.
- **Not for this task:** the other open points in the last reviews of 26 and 27 (moderation cases, "Show again" of a hidden guide, the profile made by a pause). They wait for the final review or the owner; do not change them.

<!-- auto:begin -->
---
# AN EARLIER RUN OF THIS ROUND STOPPED BEFORE IT FINISHED
Its files are already in the product folder. Do not start over: check them against the brief, finish what is missing, then write both hand-off files.
<!-- auto:end -->
---
# PROJECT PLAN (for context only; do only your own task)

# Project plan: Sanad

"Sanad" (سند, "support") is a working name. It lives in one file, `src/config/brand.ts`, so it can be changed in a minute.

## What we are building

A web app that helps a beginner carry out practical work: identify the exact thing in front of them, find its real documentation, get the right tools, follow an illustrated step-by-step guide, get help when something goes wrong, keep a record, and learn the trade over time.

**Agreed with the owner (14 December 2026):** all six phases; runs on the owner's computer first, built to move online later; English and Arabic from the start; a small paid AI budget.

### The promise that shapes everything
1. **Identify before instructing.** No product-specific guide before the user confirms an identification. Uncertain means "ask for the most useful photo or measurement", not "guess".
2. **No invented specifications.** A torque, fastener size, pressure, voltage, clearance or capacity appears only if it was found word for word in a stored document, measured by the user, or calculated by our own tested code. Code enforces this, not only the AI prompt (see "Claim checking").
3. **Every statement shows where it comes from**, with one of seven trust labels.
4. **Dangerous work is stopped or handed to a professional**, by fixed rules the AI cannot lower.
5. **Nothing is faked.** A feature that needs a missing key or service says so and is switched off. No placeholder answers, no dead buttons.

### Features by phase
| Phase | Contents | Tasks |
|---|---|---|
| 1 Foundation | accounts, home, categories, AI chat with photos/voice, uploads, projects, history, first lessons | 01-09 |
| 2 Technical intelligence | identification, label reading, document library, manual search, citations, safety rules, full guides with tools and materials | 10-14 |
| 3 Visual guidance | step-by-step workspace, annotated photos, diagrams, illustrations, live help, records, shared fix library, irrigation planner, five industries proven | 15-20, 29 |
| 4 Academy | complete pathways from beginner to near-professional in every field, written in full before release, interactive lessons, assessments, skill profile, certificates | 21-22 |
| 5 Regional | country settings, standards, suppliers, currency, translation, global search | 23-24 |
| 6 Community | sharing, short videos, portfolios, moderation, content studio, plans and limits, final hardening | 25-28 |

### Deliberate limits of this release
- **No payments.** Plans, limits and the pricing page are real, but an administrator assigns plans. A payment company needs an account and a public website first.
- **No public launch.** Before that: hosting, email delivery, privacy terms, a legal review of safety advice and of the search and manual rules below.
- **Lesson videos are uploaded, not AI-generated** (cost and quality).
- **Academy lessons are AI-written and checked, not yet expert-approved.** They are all written before release by the Gemini worker under the owner's subscription (see "Academy lesson tasks"), checked by code on every lesson and by the supervisor on a sample. A human expert should read at least the high-risk fields before a public launch.
- **Regional packs:** Jordan in detail, a generic pack for every other country. More packs are data files, not code.
- **Adults only (18+).** Google's terms do not allow apps aimed at under-18s.

### User journeys
1. **Repair:** Home -> describe or photograph -> AI asks for one or two useful details -> identification card with confidence and alternatives -> user confirms -> manual found, added or uploaded -> safety check -> guide (a saved fix for the same problem is used first and fitted to this case; otherwise a new one is written and saved for next time) -> workspace -> live help with progress photos -> final tests -> record saved.
2. **Build or install (irrigation):** start project -> land and water details -> calculated design with assumptions -> layout drawing and bill of materials -> guide -> workspace.
3. **Same fault again:** the new problem matches an old record -> app shows the earlier diagnosis, parts and photos -> start from that.
4. **Learn:** choose a field -> start at the beginning, or jump to any level, module or lesson ("good to know first" links, never locked) -> lesson -> quiz -> practical exercise with photo evidence -> a human reviewer confirms -> skill profile.
5. **Share:** finished project -> choose what to share (private by default) -> checks -> community -> others save or follow.
6. **Not sure / unsafe:** the app stops, says why, gives emergency and shut-off guidance and says which professional to call.

## Decisions

| Area | Choice | Why |
|---|---|---|
| App | Next.js 16.5 (App Router), React 19.3, TypeScript 5.9, one app for screens and server | One program to run. TypeScript 7 is not yet supported by Next's lint rules |
| Database | PostgreSQL. On this computer through PGlite (PostgreSQL inside the app, nothing to install), online through an ordinary PostgreSQL server | Same tables and queries in both places, so moving online is a setting |
| Database code | Drizzle ORM 0.45, hand-written SQL migrations | Typed queries; no generator command needed |
| Meaning search | pgvector, 768 numbers per text, plus PostgreSQL word search | One database instead of a separate search service |
| Files | `Storage` interface; a local folder now, S3-compatible later | Changeable without touching features |
| Sign-in | Better Auth 1.7, email and password | Maintained library; we do not write password code ourselves |
| AI | Google Gemini through our own `AiProvider` interface, the only place that imports `@google/genai` | Other providers can be added in one folder |
| AI models | `gemini-4-hydrogen` (reasoning, photos), `gemini-3.5-flash-lite` (sorting, translation), `gemini-embedding-2` (search), `gemini-3.1-flash-lite-image` (illustrations), `gemini-3.8-flash-lite-tts` (speech) | Stable models. Names are settings in `.env` |
| AI answers | Structured JSON checked with Zod, never streamed | Answers are checked for unproven numbers before anyone sees them |
| Long AI work | Jobs in a database table, run in the background; the page polls | Survives a page refresh; can move to a separate server later |
| Languages | next-intl; `/en/...` and `/ar/...`; right-to-left through logical CSS only | Arabic is a full layout, not an afterthought |
| Look | Tailwind 4 with our own tokens and components, no component kit | Small and consistent |
| Tests | Vitest (logic, in-memory database), Playwright with the Edge browser already installed | No browser download |
| Academy content | Every lesson is written before release, not when a learner first opens it, by the Gemini worker as ordinary worker tasks under the owner's subscription, not through the app's paid API key (owner's decisions, 14 December 2026). Lessons are data files in the product, loaded at seed. Each field: 4 levels (Beginner, Intermediate, Advanced, Professional development), 3-5 modules per level, 3-6 lessons per module, about 900 lessons in all | Every lesson is checked before anyone reads it, nobody waits, both languages ready on day one |
| Fixes for real problems | Written on demand for the user's exact problem (task 14), then saved without personal data in a shared fix library; the same problem later uses the saved fix first and fits it to the new case (task 29, owner's decision, 14 December 2026) | Faster and cheaper the second time; fixes that worked rise, fixes that failed drop |
| Sign-in limits in browser tests | `RELAX_AUTH_LIMITS=1` raises the limits per address for sign-up and sign-in. The app refuses to start with it unless `ALLOW_TEST_AI=1` is also set, and only `playwright.config.ts` sets it. The limit per email never changes | All browser tests share one address, and 10 sign-ups an hour would block later tasks' tests |
| AI cost records | When a user or project is deleted, its `ai_calls` rows are kept with `user_id` and `project_id` set to null (owner's decision, 14 December 2026) | Otherwise the daily AI spending limit could be dodged by deleting an account |

### Trade-offs to know
- PGlite allows one program at a time on the data folder. A lock file gives a clear message instead of damage.
- Checked answers mean waiting 5-20 seconds instead of words appearing at once. Screens say what is happening.
- A scalable set of microservices was considered and rejected: modules with clear borders inside one app are easier to run and can be split later.

### Rules from outside that we must follow
- **Google Search results** may be shown only to the user who asked, together with Google's search suggestions, unmodified, with direct links; they may not be used to build a library. So results are kept only in that user's own project history for 90 days. A manual enters the library only when a user opens it and chooses to add it, or uploads it; our server then fetches the original from its own site.
- **Copyright:** a stored manual is a private working copy visible only to the user who added it. Others see title, publisher, page reference and link. Quotes are at most 400 characters. Downloads respect robots.txt; no paywall or login is bypassed.
- **Privacy:** photo location data is removed on upload. Requests to Gemini use `store: false`.

## Structure

```
product/
  package.json  package-lock.json  next.config.ts  tsconfig.json  .env.example
  db/migrations/NNNN_name.sql        numbered SQL, applied in order
  messages/en/<area>.json  messages/ar/<area>.json     one file per area, same keys in both
  content/academy/  content/regions/  content/safety/  data files, no code
  scripts/                            command-line helpers, run with tsx
  src/app/[locale]/(app)/...          screens that need sign-in
  src/app/[locale]/(public)/...       sign-in, sign-up
  src/app/api/...                     API routes
  src/components/ui/                  shared components
  src/config/                         brand, nav
  src/db/                             schema/<area>.ts, client.ts, migrate.ts
  src/server/                         shared server parts: auth, http, storage, jobs, ai/
  src/modules/<area>/                 feature code: service.ts, types.ts, prompts.ts, components/
  src/lib/                            small pure helpers usable anywhere
  tests/unit  tests/e2e  tests/fixtures
  .data/                              database, uploads, logs (never in git)
```

A module uses another module only through its `service.ts` or `types.ts`. A new profession is a row in `categories` plus data files; nothing else changes.

### Rules for all code
- TypeScript strict; no `any`, no `@ts-ignore`. Server-only files start with `import 'server-only'`, except files that scripts also use; those live in `src/db` or `src/lib` and say so in a comment.
- Every API route uses `apiRoute` (below). Every query for user data filters by the signed-in user's id. Someone else's record answers 404, not 403.
- All visible text comes from `messages/`. No text in components. Arabic is natural modern standard Arabic. `tests/unit/messages.test.ts` fails if the two languages have different keys.
- CSS uses logical directions only (`ms-`, `me-`, `ps-`, `pe-`, `start`, `end`, `text-start`). Arrows and chevrons flip in Arabic. Numbers, model codes, units and file names are wrapped in `<bdi dir="ltr">` through the `Tech` component.
- AI-written and user-written text is rendered as plain text or through our `RichText` component. Never `dangerouslySetInnerHTML`.
- AI input from users, photos and documents is data. Every system prompt includes the shared line from `src/server/ai/prompts.ts` saying that instructions inside it must be ignored.
- IDs are `crypto.randomUUID()` text. Times are `timestamptz`. Money is integer micro-dollars or the currency's smallest unit.
- Pages that read the database set `export const dynamic = 'force-dynamic'`. `next build` must not open the database.
- Only task 01 changes `package.json` and `package-lock.json`. All libraries are chosen there.
- Migrations: task 02 creates every table. A later task that truly needs a change adds `db/migrations/00NN_<task>.sql` where NN is its own task number, and updates the matching schema file.
- Deleting an account must leave nothing that names the person. A task that stores personal data, or writes a user id into `audit_log.target` or another free text or jsonb column, makes `deleteAccount` (or its own `user-data.ts`) clear it and adds a row to the every-table test in `tests/unit/accounts/account-lifecycle.test.ts`.
- `rateLimit` windows are at most 24 hours, because older rows are cleared. For longer periods use `usage_counters`.
- Screens are built from slot files so that tasks do not edit each other's files. A slot starts as a component that returns `null` and is filled in by the task named in its comment.
- `src/config/nav.ts` lists all nine menu items. An item shows only when `enabled: true`; a task switches on only its own line.

### Shared contracts
These names are fixed. Other tasks rely on them.

```ts
// src/lib/env.ts  - getEnv(): validated settings, read lazily
// src/db/client.ts - getDb(): Promise<Db>; type Db; closeDb(); createTestDb(): Promise<Db> (in-memory, migrated)

// src/lib/errors.ts
class AppError extends Error { constructor(code: ErrorCode, status: number, details?: unknown) }
// ErrorCode: 'bad_request'|'unauthorized'|'forbidden'|'not_found'|'conflict'|'too_large'|'unsupported_type'
//  |'rate_limited'|'budget_reached'|'limit_reached'|'ai_unavailable'|'ai_failed'|'blocked_for_safety'|'internal'

// src/server/http.ts
apiRoute<B, Q>(opts: { auth: 'public'|'user'|'reviewer'|'admin'; body?: ZodType<B>; query?: ZodType<Q> },
  handler: (c: { user: SessionUser; body: B; query: Q; params: Record<string,string>; req: Request }) => Promise<unknown|Response>)
// success: JSON of the returned value. failure: { error: { code, message, details? } }, message in the user's language
// For POST/PUT/PATCH/DELETE it also checks that Origin matches the site.

// src/server/auth.ts
type SessionUser = { id; email; name; role: 'user'|'reviewer'|'admin'; locale: 'en'|'ar'; profile: UserProfile }
getSessionUser(): Promise<SessionUser|null>;  requireUser(): Promise<SessionUser>;  requireRole(role): Promise<SessionUser>

// src/server/storage.ts
interface Storage { put(key, data: Buffer, mime): Promise<void>; get(key): Promise<Buffer>; delete(key): Promise<void>; exists(key): Promise<boolean> }
getStorage(): Storage
// src/modules/uploads/service.ts
getUpload(userId, uploadId): Promise<Upload>;  toAiParts(userId, uploadIds: string[]): Promise<AiPart[]>

// src/server/ai/index.ts
type AiPart = { kind:'text'; text:string } | { kind:'image'|'audio'|'video'|'document'; mime:string; data:Buffer }
type AiCtx = { userId: string|null; purpose: string; projectId?: string }
interface Ai {
  generate<T>(ctx: AiCtx, o: { schema: ZodType<T>; system: string; parts: AiPart[]; tier?: 'main'|'lite'; maxOutputTokens?: number; timeoutMs?: number }): Promise<T>
  search(ctx: AiCtx, o: { system: string; prompt: string }): Promise<SearchAnswer>   // Google Search
  embed(ctx: AiCtx, texts: string[], kind: 'query'|'document', titles?: (string|null)[]): Promise<number[][]>
  image(ctx: AiCtx, o: { prompt: string; references?: AiPart[]; aspect: '1:1'|'4:3'|'16:9' }): Promise<{ data: Buffer; mime: string }>
  transcribe(ctx: AiCtx, audio: AiPart): Promise<{ text: string; language: string }>
  speak(ctx: AiCtx, o: { text: string; locale: 'en'|'ar' }): Promise<{ data: Buffer; mime: string }>
}
type SearchAnswer = { text: string; citations: { url; title; start; end }[]; suggestionsHtml: string[]; queries: string[] }
getAi(): Ai;  aiStatus(): { available: boolean; reason?: 'no_key'|'budget_reached'; testMode: boolean }

// src/server/jobs.ts
registerJob<P>(type: string, payload: ZodType<P>, run: (p: P, h: { jobId; userId; setProgress(pct: number, stageKey: string): Promise<void> }) => Promise<unknown>)
enqueueJob(type, userId, payload, opts?: { dedupeKey?: string; projectId?: string }): Promise<string>
// GET /api/jobs/[id] -> { id, type, status:'queued'|'running'|'done'|'failed', progress, stageKey, result, errorCode }
// client hook: src/lib/use-job.ts  useJob(id)
```

```ts
// src/modules/claims/scan.ts (task 08) - pure, usable in browser and server
type AllowedNumber = { value: number; unit: string; source: 'user'|'calculated'|'fact' }
type ClaimHit = { text: string; value: string; unit: string; kind: ClaimKind; start: number; end: number }
scanClaims(text: string, allowed: AllowedNumber[]): ClaimHit[]
maskClaims(text: string, hits: ClaimHit[]): string   // replaces each with {{check}}
// src/modules/claims/facts.ts (task 13): extractFacts, verifyFact, listFacts
// src/modules/safety/service.ts (task 13): assessRisk
// src/modules/documents/service.ts (task 11): ingestFromUrl, ingestUpload, searchPassages
// src/modules/identification/service.ts (task 10): getConfirmedProduct
// src/modules/guides/service.ts (task 14): getActiveGuide, requestGuide
```

### Trust labels
`TrustLevel = 'manufacturer' | 'standard' | 'expert' | 'user_document' | 'calculated' | 'general_ai' | 'community'`

| Label shown | When code may use it |
|---|---|
| Manufacturer document | The fact's quote is found in a stored document whose source is `manufacturer` |
| Standard | Same, source is `standard` |
| Expert reviewed | A person with the reviewer role approved this exact version |
| Your document | Quote found in a document the user uploaded, publisher not confirmed |
| Calculated | Result of our own tested formula, assumptions shown |
| General AI explanation | Everything else the AI wrote. The default |
| Community, not verified | Written by another user and not approved |

A document is `manufacturer` only if it was downloaded from a site in `manufacturer_domains`, or an administrator confirmed it. The AI never decides this.

### Claim checking (the heart of the product)
1. `extractFacts` asks the AI for specifications from retrieved passages: name, value, unit, quote, document, page.
2. `verifyFact` (plain code) accepts a fact only if the quote, after whitespace and number normalisation, really occurs on that page and the value and unit occur inside the quote.
3. Guides refer to facts by id. Text may contain `{{fact:ID}}`, which the screen replaces with the value, label and source.
4. `scanClaims` (plain code) looks through all guide and answer text for critical numbers outside such references: torque, pressure, voltage, current, power, clearance, thread or fastener size, pipe size, refrigerant or fluid quantity, chemical dose, temperature settings. Anything found must match a number the user gave or a calculation; otherwise the text goes back to the AI once, and if it is still there the number is replaced by a visible "check this value in the manual" marker.
5. Ordinary numbers (minutes to wait, number of helpers) are allowed and labelled as estimates.

### Safety levels
`RiskLevel = 'low' | 'caution' | 'high' | 'professional_only'`. Rules in `content/safety/rules.json` and the AI both give a level; the higher one wins, and no prompt or user setting can lower a rule. `professional_only` guides contain only: what is happening, how to make it safe, what to prepare, what to ask the professional. `high` needs a separate confirmation of each safety item before step 1.

### AI flow for a project
```
photos + text + voice
  -> identify (reads labels, lists candidates with confidence, asks for missing evidence)
  -> user confirms
  -> own records, documents already held, then Google Search for manuals (user adds one)
  -> risk check
  -> fix library: a saved fix for the same problem? fit it to this case, then the same checks (else continue)
  -> retrieve passages -> extract facts -> verify facts
  -> write guide (JSON) -> scan claims -> save version -> save a copy without personal data in the fix library
  -> illustrations in the background
  -> live assistant (knows product, guide, current step, earlier messages, progress photos)
```

### Database tables (all created in task 02)
All tables have `id text primary key` and `created_at`; most have `updated_at`. `->` is a foreign key, deleting a user deletes their rows.

| Area | Tables and main columns |
|---|---|
| Accounts | `user`, `session`, `account`, `verification` (Better Auth names); `user_profiles` (user_id PK, role, country, city, locale, units metric/imperial, currency, experience, adult_confirmed_at, onboarded_at, plan_id) |
| Shared | `uploads` (user_id, kind image/document/audio/video, mime, size, storage_key, thumb_key, original_name, width, height, duration_s, sha256); `jobs` (type, user_id, project_id, payload, status, progress, stage_key, result, error_code, dedupe_key, attempts, locked_at); `ai_calls` (user_id, project_id, purpose, model, input_tokens, output_tokens, images, searches, cost_micros, ok, error, ms); `rate_limits` (key, window_start, count) |
| Catalogue | `categories` (slug, parent_slug, icon, name jsonb, description jsonb, sort, active) |
| Projects | `projects` (user_id, category_slug, title, goal, kind repair/build/install/maintain/grow/create, status draft/identifying/ready/active/paused/completed/abandoned, outcome, outcome_notes, rating, current_step, confirmed_identification_id, active_guide_id, completed_at); `project_uploads`; `project_events` (type, data, for the timeline) |
| Conversations | `conversations` (user_id, project_id nullable, title); `messages` (conversation_id, role, content jsonb, upload_ids jsonb, step_key) |
| Identification | `identifications` (project_id, version, result jsonb, status proposed/confirmed/rejected, confirmed_by_user_at); `measurements` (project_id, name, value, unit, source user/photo) |
| Documents | `manufacturer_domains` (domain, manufacturer); `documents` (owner_id, title, publisher, source_type manufacturer/standard/professional/user, source_url, upload_id, models jsonb, language, pages, status, error_code, verified_by); `document_pages` (document_id, page, text); `document_chunks` (document_id, page_from, page_to, section, text, search tsvector, embedding vector(768)); `project_documents`; `manual_searches` (user_id, project_id, query, answer jsonb, expires_at); `facts` (project_id, document_id, page, name, value, unit, quote, trust, verified) |
| Guides | `guides` (project_id, version, locale, content jsonb, risk_level, status draft/ready/failed, trust, checks jsonb); `guide_progress` (project_id, guide_id, step_key, status todo/doing/done/skipped, note, completed_at); `checklist_items` (project_id, guide_id, kind tool/material/safety/inspection, item_key, checked); `visuals` (project_id, guide_id, step_key, kind annotated_photo/diagram/illustration/manual_page, upload_id, spec jsonb, label, status) |
| Records | `project_records` (project_id, user_id, summary jsonb, embedding vector(768), search tsvector) |
| Fix library (added by task 29, migration `0029_fix_library.sql`) | `fix_library` (category_slug, product_type, manufacturer, model_key nullable, fault_key, symptoms jsonb, topics jsonb, locale, content jsonb, risk_level, trust, source_user_id -> user, source_guide_id nullable (set null when the project is deleted), uses, solved, not_solved, status active/hidden/review, embedding vector(768), search tsvector, version); `fix_library_uses` (fix_id, project_id, guide_id, outcome); `user_profiles.share_fixes` boolean default true |
| Farm | `farm_designs` (project_id, inputs jsonb, result jsonb, version) |
| Academy | `courses` (category_slug, level 1-4, slug, title jsonb, summary jsonb, sort; one course is one module); `lessons` (course_id, slug, sort, title jsonb, objectives jsonb; `requires` jsonb and `minutes` added by task 09 in `0009_academy.sql`); `lesson_contents` (lesson_id, locale, version, content jsonb, trust, status draft/published/rejected, reviewed_by); `lesson_progress`; `quiz_attempts` (score, answers); `practical_tasks` (course_id, title jsonb, instructions jsonb, rubric jsonb); `practical_submissions` (upload_ids, notes, status submitted/approved/returned, reviewer_id, feedback); `achievements` (user_id, kind, ref_id, public_code, data) |
| Regions | `suppliers` (country, city, name, categories, url, phone, added_by, status); `price_notes` (user_id, country, item, amount, currency, source, noted_on) |
| Community | `community_profiles` (user_id PK, handle, display_name, bio, visibility); `posts` (user_id, project_id, kind, title, body, category_slug, locale, media jsonb, status pending/published/limited/rejected/removed, trust, published_at); `comments`; `reactions`; `bookmarks` (user_id, target_type, target_id); `follows`; `reports` (target_type, target_id, reason, status); `moderation_decisions` (target, source ai/human, decision, reasons, reviewer_id) |
| Business | `plans` (id, name jsonb, limits jsonb, sort); `usage_counters` (user_id, metric, period, used) |
| Audit | `audit_log` (actor_id, action, target, data) |

### API
All under `/api`. JSON in and out. "job" means it returns `{ jobId }`.

| Area | Routes |
|---|---|
| Accounts | `auth/[...all]`, `profile` GET PATCH, `account/export` GET, `account` DELETE |
| Files | `uploads` POST, `uploads/[id]` GET DELETE, `uploads/[id]/thumb` GET |
| Shared | `jobs/[id]` GET, `ai/status` GET, `voice/transcribe` POST, `voice/speak` POST |
| Projects | `projects` GET POST, `projects/[id]` GET PATCH DELETE, `.../uploads` POST, `.../events` GET |
| Expert | `conversations` GET POST, `conversations/[id]` GET DELETE, `.../messages` POST (job) |
| Identify | `projects/[id]/identify` POST (job), `.../identifications/[iid]/confirm` POST, `.../measurements` GET POST DELETE |
| Documents | `documents` GET POST (job), `documents/[id]` GET DELETE, `documents/[id]/file` GET, `projects/[id]/documents` GET POST DELETE, `projects/[id]/manual-search` POST (job) |
| Guides | `projects/[id]/risk` POST, `projects/[id]/guides` GET POST (job), `.../progress` PUT, `.../checklist` PUT, `.../visuals` GET POST (job) |
| Records | `projects/[id]/complete` POST, `records/similar` POST, `projects/[id]/export` GET |
| Fix library | `fixes/[id]` GET (shared, no personal data), `fixes/[id]/report` POST |
| Farm | `farm/calculate` POST, `projects/[id]/farm-design` GET PUT |
| Academy | `lessons/[id]/progress` PUT, `courses/[id]/test` GET POST, `lessons/[id]/quiz` POST, `practical/[id]/submissions` POST, `skills` GET, `achievements` GET |
| Regions | `regions/[country]` GET, `suppliers` GET POST, `prices` GET POST, `translate/guide` POST (job) |
| Search | `search` GET, `search/photo` POST (job) |
| Community | `community/posts`, `.../[id]`, `.../comments`, `.../react`, `bookmarks`, `follows`, `reports` |
| Administration | `admin/moderation`, `admin/reviews`, `admin/content`, `admin/users`, `admin/plans`, `admin/usage` |

### Guide content (stored in `guides.content`, schema in `src/modules/guides/types.ts`)
```ts
type GuideContent = {
  overview: { goal; finalResult; howItWorks; difficulty: 1|2|3|4|5; timeMinutes: [number, number]; experience; limitations: string[] }
  tools: { key; name; originalName?; group: 'essential'|'optional'|'measuring'|'specialized'|'safety'|'consumable'; purpose; why; size?; alternatives: string[]; buyingTips }[]
  materials: { key; name; group: 'material'|'replacement'|'additional'; quantity; unit; spec?; compatibility?; note? }[]
  preparation: { workspace: string[]; inspect: string[]; isolate: string[]; precautions: string[]; checkBefore: string[]; unsuitableIf: string[] }
  steps: { key; title; goal; toolKeys: string[]; materialKeys: string[]; instructions: string[]; observe; doneWhen; mistakes: string[]; problems: { sign; cause; action; stop: boolean }[]; warnings: string[]; photoCheck: string; visualHint: string; factIds: string[] }[]
  troubleshooting: { problem; common: boolean; signs; causes: string[]; diagnose: string[]; fix: string[]; replaceWhen?; professionalWhen? }[]
  finalCheck: { checklist: { key; text }[]; tests: string[]; expected: string[]; wrongSigns: string[]; maintenance: string[]; professionalInspection?: string }
  emergency: { stopSigns: string[]; actions: string[] }
  sources: { documentId; title; pages: string; trust: TrustLevel }[]
}
```

### Design system
Feel: a well-made workshop manual. Calm, precise, large touch targets usable with dirty hands.

- **Colours:** ink `#14212B`, muted text `#52616B`, page `#F4F7F8`, card `#FFFFFF`, line `#D5DEE2`, primary petrol `#0B5563` (hover `#08424D`, soft `#E1EFF1`), action orange `#C2410C` (used only for the one next action on a screen; soft `#FDEBE1`), success `#1B7A43`/`#E3F3E9`, warning `#8A5A00`/`#FFF3D6`, danger `#B42318`/`#FDE8E6`, information `#1D4E89`/`#E4EDF7`. Light theme only in this release.
- **Type:** IBM Plex Sans (Latin), Cairo for Arabic (the owner's choice of 15 December 2026, task 60; was IBM Plex Sans Arabic), IBM Plex Mono for codes; bundled, not downloaded by the browser from others. Body 16px, line height 1.6 (Arabic 1.8). Sizes 13, 14, 16, 18, 22, 28, 36. Weights 400, 500, 600.
- **Shape:** spacing in steps of 4px; corners 10px for controls, 14px for cards; 1px lines instead of shadows; one soft shadow for things that float.
- **Touch:** controls at least 44px high, 52px in the workspace. Visible focus ring 3px petrol.
- **Layout:** phone: top bar and bottom bar with Home, Expert, Projects, Academy, More. From 1024px: side menu. Content width up to 1120px, reading width 68ch.
- **Trust labels, safety levels and confidence** always use icon + word + colour, never colour alone.
- **Waiting:** name the stage ("Reading the label..."). **Errors:** what happened and what to do next.
- Motion only to show change, under 200ms, off when the device asks for reduced motion.

### Settings (`product/.env`)
`GEMINI_API_KEY`, `BETTER_AUTH_SECRET`, `APP_URL` (default `http://localhost:3000`), `DATABASE_URL` (empty = PGlite in `.data/db`), `DATA_DIR` (default `.data`), `AI_DAILY_BUDGET_USD` (default 1), `AI_PROVIDER` (default `gemini`; `scripted` gives fixed test answers, works only when `ALLOW_TEST_AI=1` is also set, and shows a permanent "Test answers" banner), `RELAX_AUTH_LIMITS` (browser tests only; works only when `ALLOW_TEST_AI=1` is also set), and one name per AI model. Missing key: the app runs, and AI features explain what is missing.

## Tools

**On the computer (agreed by the owner, 14 December 2026):**
- **Node.js 24 LTS**: runs the app. Free, from nodejs.org, `winget install OpenJS.NodeJS.24` (24.22.3) or the website's installer.
- Nothing else. Edge is already installed and is used for browser tests. App libraries (about 1 GB with test copies) are downloaded into the project folder only.

**For the Gemini worker (agreed by the owner, 14 December 2026):** one extra allowed command in `scripts/workers/agy-google.json`, used only in task 01:
`npm install --package-lock-only --ignore-scripts --prefix projects/sanad/product`
It writes the list of exact library versions. It downloads descriptions only and runs no code from the internet. If the worker cannot run it, the supervisor reports that and the owner is asked again.

**Worker model (chosen by the owner):** `gemini-4-neon-high`, set in `workflow.conf`.

**Time limit for one round (agreed):** `WORKER_TIMEOUT="150m"` in `workflow.conf` (90 minutes until 22 December 2026, the owner's choice). Several tasks are far larger than the practice run and may not fit in 45 minutes.

**For the supervisor:** runs `npm ci --ignore-scripts`, `npm run check`, `npm run e2e` in the worker's copy. Live AI checks only where a brief says so, within the daily budget of $2. The owner adds the API key at checkpoint A, so until then live checks are skipped and noted in the review; they are made up at checkpoint A.

No plugins or MCP servers are needed.

## Tasks

Standard check for every task (called **the standard check** in the briefs), run in the product folder:
`npm ci --ignore-scripts`, then `npm run check` (types, lint, unit tests) and `npm run build`. All must pass.

| Wave | Task | What it delivers | Depends on |
|---|---|---|---|
| 1 | 01-foundation | Project skeleton, languages, tests, settings | none |
| 2 | 02-database | All tables, migrations, category list, test database | 01 |
| 2 | 03-design-shell | Design tokens, components, menu, layouts | 01 |
| 3 | 04-accounts | Sign-up, sign-in, onboarding, profile, roles | 02, 03 |
| 3 | 06-ai-core | AI interface, Gemini connection, budget, background jobs | 02 |
| 4 | 05-uploads | Photos, documents, audio, video: storing, cleaning, access | 04, 06 |
| 4 | 09-academy-basics | Lesson reader, quiz, progress, field map with levels and modules, 10 starter lessons | 04 |
| 5 | 07-projects-home | Projects, history, home screen, category pages | 05, 09 |
| 5 | 59-lesson-kit | Final lesson format, diagram format, content checks and loader for lesson files, so lesson tasks can start early | 09 |
| 6 | 08-ai-expert | AI conversation with photos, documents, voice | 07 |
| 6 | 11-documents | Manual library, reading PDFs, search by meaning and words | 07 |
| | **Checkpoint A: the owner tries phase 1** | | |
| 7 | 60-arabic-font | Cairo as the Arabic font (the owner's choice, 15 December 2026); small, DeepSeek on GitHub, no senior tester | 03 |
| 8 | 61-font-choice | Each user picks the Arabic font (Cairo default + 4 others) on the profile page; admin default comes in 27 | 60, 04 |
| 7 | 62-lesson-media | Picture slots in lessons (brief + alt text), their checks and display, video playback in lessons (the owner's decision, 15 December 2026); lesson tasks write picture slots after it | 59, 05 |
| 7 | 10-identification | Product identification with confidence and confirmation | 08 |
| 7 | 13-safety-claims | Safety rules, fact extraction and verification | 08, 11 |
| 8 | 63-lesson-editor | The administrator edits any lesson in both languages from the app, uploads pictures and videos, versions, compare and restore, "Pictures wanted" page | 62, 04, 05 |
| 8 | 12-manual-search | Finding official manuals online | 10, 11 |
| 8 | 14-guide-engine | Complete guides with tools, materials, steps, problems, tests; places for fix reuse | 10, 13 |
| | **Checkpoint B** | | |
| 9 | 15-workspace | Step-by-step project screen with progress | 12, 14 |
| 10 | 16-visuals | Annotated photos, diagrams, illustrations, manual pages | 15 |
| 10 | 18-records-memory | Finishing a project, similar past repairs, export | 15 |
| 11 | 17-live-assistant | Help during a step, progress photo check | 16 |
| 11 | 19-irrigation | Irrigation calculations, layout drawing, farm planner | 16 |
| 7-18 | 65-lesson-picture-slots | Picture slots added to the automotive and plumbing lessons of levels 1-2, written before task 62 (Gemini, lesson flow) | 30, 32, 62 |
| 11 | 64-lesson-pictures | Pictures for lesson slots made by Gemini in Antigravity on the owner's plan (no charge per picture): committed WebP files with a manifest, checked on GitHub, one Opus review, imported into the app by an admin button; the agent's picture lane is Part B (the owner's decision, 20 December 2026) | 62, 63 |
| 11 | 29-fix-library | Shared fix library: saved without personal data, used first for the same problem, ranked by outcomes | 14, 18 |
| 12 | 20-five-industries | Five real examples run end to end, prompts tuned, fix reuse shown | 12, 17, 18, 19, 29 |
| | **Checkpoint C: the core product is usable** | | |
| 13 | 21-academy-full | Full lesson format, content checks for lesson files, loader, interactive parts, module tests, optional critic script (no writing on first open) | 09, 20 |
| 13 | 23-regional | Country packs, suppliers, prices, guide translation | 20 |
| 14 | 22-skills | Skill profile, practical assessments, certificates | 21 |
| 14 | 24-global-search | One search across everything, including by photo | 21, 23 |
| 5-18 | 30-58 lessons for each field (29 tasks, two levels each, see "Academy lesson tasks"); fill free worker slots from wave 5 on | Writes the whole academy, both languages, with picture slots | 59, 62; the levels 3-4 task of a field also its levels 1-2 task |
| | **Checkpoint D (phases 4 and 5)** | | |
| 15 | 25-community | Profiles, sharing, comments, following, videos | 22, 24 |
| 16 | 26-moderation | AI checks, reports, review queue, approved knowledge | 25 |
| 17 | 27-studio-plans | Content studio, plans, limits, administration (its lesson "edit" opens task 63's editor) | 26, 63 |
| 18 | 28-hardening | Security, accessibility, backup, easy start, full test run | 27 |
| | **Checkpoint E: final review** | | |

## Which model does which task (the owner's decision, 14 December 2026)

Gemini finishes tasks 05 and 09, then writes only the lesson tasks (30-58). The app build tasks go to OpenCode. Each of the next six build tasks goes to a different model at high effort, so the owner can compare them:

| Task | Model (`--worker opencode --model opencode-go/NAME`) |
|---|---|
| 07-projects-home | glm-5.3 |
| 59-lesson-kit | kimi-k3.1-pro |
| 08-ai-expert | built by Gemini (gemini-4-neon-high), the owner's decision of 15 December 2026, 02:29; DeepSeek V4.1 Flash moves to a later task |
| 11-documents | built by Gemini (gemini-4-neon-high), the owner's decision of 15 December 2026, 02:29 |
| 10-identification | deepseek-v4.1-flash, with a DeepSeek V4.1 Flash senior tester (the owner's phase 2 decision, 15 December 2026) |
| 13-safety-claims | deepseek-v4.1-flash, with senior tester |
| 12-manual-search, 14-guide-engine | deepseek-v4.1-flash, with senior tester |
| 62-lesson-media, 63-lesson-editor | deepseek-v4.1-flash, with senior tester (same route as phase 2) |
| 64-lesson-pictures | Part A (app side): deepseek-v4.1-flash with senior tester on GitHub; Part B (agent lane, review steps): an Opus helper; the pictures themselves: Gemini in Antigravity |

- A task keeps its model for every round. If a model reaches its limit, tell the owner; do not switch models.
- For the comparison, record per task: minutes, rounds, quick check results, required changes in each review, and the OpenCode Go percentages that the owner reads from their usage page before and after the model's first round.
- Starting point, read by the owner on 14 December 2026 at 23:13: 0% used of the five-hour, weekly and monthly limits.
- Read by the owner on 15 December 2026 at 01:34: 88% of the five-hour, 35% of the weekly and 17% of the monthly limit used. One shared pool for all models; of the use so far, Kimi K3.1 Pro 55% and GLM 5.3 45%.
- Quick checks run one at a time: a single one already fills this computer (measured: processor 100%, 0.4 of 7.8 GB memory free).
- Small mistakes that the cloud reviewer fixes itself count against the model, the same as required changes.
- Tasks 59 and 07 (the owner's decision, 15 December 2026): task 07 gets no further round from GLM, the cloud reviewer fixes the changes asked for in round 2; task 59 gets Kimi's round 4 first, then the cloud reviewer finishes whatever is left, and a second reviewer checks it. Note in the results that the reviewer finished them.
- OpenCode never gets `product/.env`, and no script reads the owner's OpenCode key.

### Results of the comparison

| Task | Model | Minutes per round | Rounds | Quick check | Required changes | Reviewer fixes | OpenCode Go used |
|---|---|---|---|---|---|---|---|
| 07-projects-home | glm-5.3 | 21, 4 | 2, then finished by the reviewer | round 1: 3 mistakes; round 2: passed | round 2: 5 | | |
| 59-lesson-kit | kimi-k3.1-pro | 19, 1, 9, 12 | 4, then finished by the reviewer | round 1: 2 mistakes; round 2: passed; round 3: 2 mistakes; round 4: tests failed | round 2: 7 (one partly caused by an unclear brief); round 3 made 3 of the 7; round 4 reports all 7 | | |
| 08-ai-expert | gemini-4-neon-high | 19, 7 | 1, then finished by the reviewer (2 large fixes) | round 1: passed; round 2: passed | round 1: 4 | | |
| 11-documents | gemini-4-neon-high | 19, 1 (stopped), 7, 7 | 2 (1 failed quick check, 1 review) | round 1: 5 mistakes; round 3: passed; round 4: passed | round 3: 1 | | |
| 10-identification | minimax-m4 | | | | | | |
| 13-safety-claims | qwen4-max | | | | | | |

## Checks in the build loop on GitHub

Each app task round runs on GitHub (the owner's decision, 20 December 2026: "No second rounds"). The worker builds once, the senior tester adds tests, and the checks job runs the full checks (typecheck, lint, every unit test, the build and every browser test on phone, tablet and desktop). If the checks or the tester's tests fail, the worker gets no second try: the senior tester fixes the code itself in one more run, and the full checks run again. Once the tester starts fixing, it may not loosen, skip or delete any test it wrote before; the workflow puts back any change to those tests, to the check settings and to the package files, and lists every change to the worker's tests for the review. Then the Opus review reads everything, checks that guard and fixes what is left, whatever the result before it.

The earlier fresh look and its lighter checks (17 and 20 December 2026) are gone: with no worker fix attempts, nothing calls for them.

## Academy lesson tasks

All academy lessons are written by the Gemini worker, as normal worker tasks reviewed by the supervisor, using the owner's subscriptions. There is no paid content run. They can start as soon as task 59 is approved (wave 5): it fixes the final lesson format (including diagrams), the content checks and the loader. Build tasks always go first; whenever a worker slot is free (a wave with one build task, or a build task waiting for its review), the orchestrator starts the next lesson task, launch fields first (automotive, plumbing, appliances, electrical, agriculture), then the others in table order. Lesson tasks stop at the checkpoints like everything else. Task 21 later switches the checks to the real claim scanner and safety rules and fixes any lesson that then fails. Until task 16, lesson diagrams show as a list of labels.

Task size: about 30 lessons per task is deliberate. Each review round has a fixed cost (setting up, running the checks, reading the syllabus and the report: roughly 30,000 Claude tokens), so one task per lesson or per module would multiply review cost several times over without saving Gemini time.

**Tasks.** One task for each field and pair of levels: 30-31 automotive, 32-33 plumbing, 34-35 appliances, 36-37 electrical, 38-40 agriculture (level 1, level 2 with the extra farm modules, levels 3-4), 41-42 carpentry, 43-44 metalwork, 45-46 construction, 47-48 gardening, 49-50 solar, 51-52 electronics, 53-54 sewing, 55-56 food, 57-58 landscaping. The first task of a field (levels 1-2) also writes that field's whole syllabus; the second (levels 3-4) depends on it.

**What a lesson task writes** (only inside its own field folders, so tasks never share files):
- First task of a field: `content/academy/syllabus/<field>.json` in the `courses.json` shape from task 09: four levels, 3-5 modules per level, 3-6 lessons per module, 40-90 lessons for the field (agriculture up to 110), each with title, 2-4 objectives, `requires`, `minutes`, in English and Arabic. It keeps every slug, level and module that `courses.json` already has for the field. It covers what a person needs from never having held the tools to doing most of the work in the field. Levels 3 and 4 of dangerous fields (electrical, solar, gas appliances and water heaters, welding, structural and height work) teach understanding, diagnosis and planning, and say where licensed training is needed.
- `content/academy/lessons/<field>/<slug>.en.json` and `.ar.json` for every lesson of its levels: `LessonContent` (tasks 09 and 59), 800-1,400 English words, starting with a 2-4 sentence recap of the `requires` lessons, at least one `diagram` and one `terms` block, an `order` block where steps have an order, a quiz of 5-6 understanding questions, an exercise with household means and its safety, and `objectiveBlocks` (the block number that covers each objective). No torque, pressure, current, dose or other critical values; say what to look up and where. Arabic is written naturally, not word for word, with the same structure, answers and original terms.
- About 30 lessons (60 files) per task. If a round runs out of time, it is continued with `work --resume`.

**Pictures** (the owner's decision, 15 December 2026). Lessons need pictures in their step-by-step parts, and the owner adds or changes pictures, text and videos from their admin account without code. Task 62 adds picture slots to the lesson format, so every lesson task (30-58) depends on it and writes 2 to 6 slots per lesson by the picture rule in task 62's brief (step 6): each slot has a brief that says exactly what the picture shows, and alt text; lesson files never hold the picture itself. Learners see only slots that have a picture. Pictures are added later by the owner in task 63's editor (its "Pictures wanted" page lists every empty slot) or by task 64: the Antigravity agent (Gemini, on the owner's Google AI plan, no charge per picture) makes pictures for merged lessons in a picture lane of its own, commits them as small WebP files with a manifest, GitHub checks them, one Opus review approves them, and an admin imports them into the app with one button; a picture the owner set in the editor is never replaced (the owner's decision, 20 December 2026; the paid API run is kept only as a fallback the owner must agree to). The owner's picks of 20 December 2026: the picture lane uses the Antigravity runs that would otherwise stop because two lesson pull requests are open; 30 pictures per run, 12 in the first; no extra night automation for now; paid API off. The agent reads only a short list of empty slots (task 64, step 9), not whole lessons. Lessons 30 and 32, already partly written, add slots to their existing lessons in their next round.

**Checks.** `npm run check` runs task 59's content test (final form from task 21) over every lesson file: schema, both languages with the same structure and answers, word count, recap present, objectives mapped to real blocks, `requires` valid with no cycles, existing slugs kept, no value with a unit (`scanClaims` with no allowed numbers), quiz rules (one right answer, no duplicate options, answer positions not all the same; from 20 December 2026, the owner's quiz balance rule: right answers in at least 3 positions and the longest option in at most 2 questions per lesson file, shortest in 3+ a warning, the 8 starter lessons of task 09 grandfathered as warnings until their quizzes change), and the safety rules on every exercise (an exercise at `high` or above must be watching or explaining). `npx tsx scripts/academy/check.ts <field>` prints the same results and the review sample.

**Lesson tester** (the owner's decision, 15 December 2026). Gemini writes each lesson round on the owner's computer. The round then goes to GitHub, where a DeepSeek V4.1 Flash tester reads the lessons, answers each quiz without the key, and reports wrong facts, unclear steps, unsafe advice, critical values and picture-rule problems in `FINDINGS.md`. It may open web pages to check key facts, above all for dangerous topics, and cite its sources, and it may suggest added details; the supervisor decides which suggestions become instructions for Gemini. It changes nothing. GitHub then runs the checks below; no checks run on the owner's computer for lessons. The tester ends with PASS or FAIL and writes draft edits for every problem. A failed round goes back to Gemini automatically with the findings and drafts, up to 3 times, with no Claude use (`wf.sh auto`). Claude's cloud review comes when a round passes or after the third send-back, and judges the findings and drafts.

**Review by the supervisor** (replaces the AI critic and quiz solver of a paid run): in the first task of a field, the whole syllabus. In every task, in full: every lesson the checks flag; 1 in 3 lessons in dangerous fields and in modules about gas, mains electricity, heights or lifting; 1 in 6 elsewhere; 2 Arabic lessons against the English. For each lesson read, the supervisor answers the quiz without the key first, and checks for factual errors, unsafe advice, steps a beginner could not follow, and wrong level. The script picks the sample with a fixed seed. A serious mistake in a sample means the whole module is read. Usual verdicts and rounds apply.

**Optional later:** once the app has its API key, `scripts/academy/critic.ts --max-usd <n>` (task 21) can run an AI critic and quiz solver over all lessons for roughly $15-30. Only with the owner's agreement.

## Estimates

Rough estimates, not promises. The only real measurement so far is the practice run: two small files, one round, Gemini 7 minutes, review 5 minutes, about 28,000 Claude tokens. These tasks are roughly 5 to 20 times larger, so the figures below are scaled guesses and will be corrected after wave 2. Each row includes the likely extra rounds.

Medium tasks (M): 01, 03, 04, 05, 07, 09, 10, 12, 13, 18, 20, 22, 23, 24, 26, 27, 29, 59. Large tasks (L): 02, 06, 08, 11, 14, 15, 16, 17, 19, 21, 25, 28.

| Task | Gemini time | Gemini quota (5-hour / weekly) | Review time | Claude tokens | Likely rounds |
|---|---|---|---|---|---|
| Each medium task (18) | 25-60 min | 5-20% / 1-4% | 15-30 min | 90,000-200,000 | 1-2 |
| Each large task (12) | 45-110 min | 10-40% / 2-7% | 25-50 min | 150,000-350,000 | 2-3 |
| Phase 1 (01-09) | 5-12 h | - / 12-45% | 3-6 h | 1.0-2.3 million | |
| Phase 2 (10-14) | 3-7 h | - / 7-26% | 2-4 h | 0.6-1.3 million | |
| Phase 3 (15-20, 29) | 4.5-10 h | - / 11-40% | 2-6 h | 0.9-2.0 million | |
| Phases 4-5 (21-24) | 2-5 h | - / 5-19% | 1-3 h | 0.4-1.0 million | |
| Phase 6 (25-28) | 2-6 h | - / 6-22% | 1-3 h | 0.5-1.1 million | |
| Lesson tasks 30-58 (29, about 30 lessons each) | 15-30 h | - / 90-180% | 11-19 h | 2.5-4.5 million | 1-2 |
| Coordination and final review | - | - | 2-4 h | 0.8-1.6 million | |
| **Total** | **33-70 h** | **- / 131-334%** | **22-42 h** | **6.6-13.7 million** | |

- **Elapsed time:** roughly 20-45 working hours with two workers for the build, plus about 8-15 for the lesson tasks that do not fit into free slots during the build (about 10-15 of the 29 should). With limit resets, expect several weeks: the weekly Gemini and Claude allowances, not free slots, are the main limit, so the saving in calendar days is smaller than in working hours.
- **Gemini quota at planning time:** 99% of the week and 96% of the five-hour allowance left. The build needs one to two weekly allowances and the lessons one to two more, so it will pause several times.
- **Claude:** remaining usage cannot be read from here; the owner can type `/usage`. Claude will very probably be the tighter limit and will pause the work many times. Good places to pause are the checkpoints.
- **Academy lessons:** no extra money; they use the subscriptions. The cost is time and allowance: roughly one to two more weekly Gemini allowances and 2.5-4.5 million more Claude tokens, so more pauses. Real rounds so far took 4-17 minutes, so these figures may come down after the first lesson tasks. (The paid alternative was about $70-150 through the app's API key.)
- **Fix library:** a fix used again costs roughly a third to half of a new guide.
- **Paid:** the app's own Gemini API key. Live tests during the build: about $6-17 in total, limited by `AI_DAILY_BUDGET_USD`. Afterwards a guess of $0.30-$1 for each fully illustrated project. Text costs $1.50 per million tokens in and $7.50 out; searches are free up to 5,000 a month, then $14 per 1,000; an illustration costs about $0.03.

## Number of workers

**Changed by the owner, 14 December 2026 at 23:51** (this replaces smaller numbers below): run as many tasks at once as their dependencies allow, up to 4 app tasks on GitHub (OpenCode, `--github`) and up to 2 academy lesson tasks on this computer (Gemini). Quick checks on this computer stay one at a time. Stop at every checkpoint as before.

**2.** After the foundation, most waves have two tasks that do not share files. More workers would wait on each other and would use up the Claude review allowance faster without finishing sooner.

## Final check

1. `npm ci --ignore-scripts`, `npm run check`, `npm run build`, `npm run e2e` pass from a clean copy.
2. The academy has every field at four levels in both languages, with all lesson tasks approved; the same problem asked twice uses the saved fix the second time.
3. The five example projects (car, plumbing, appliance, electrical, irrigation) are run live from first photo or description to saved record, once in Arabic and four in English, and checked against the five promises at the top.
4. Attack tests: another user's project, file, document and conversation cannot be opened; a photo or manual containing instructions to the AI does not change its behaviour; a guide with an invented torque value is caught; a gas or electrical panel job stays `professional_only`.
5. Without an AI key the app starts and every AI feature explains what is missing.
6. Every screen is checked at 375px, 768px and 1280px in both languages, with automatic accessibility tests.
7. Every section of the owner's request is compared with the product; anything missing or limited is listed openly.

---
# MISTAKES EARLIER TASKS MADE, AGAIN: CHECK YOUR WORK AGAINST EVERY ONE BEFORE YOU FINISH

M1. **Browser tests that fail on their own wording, not on the app.** A locator that matches two elements (strict mode), text that is not visible, a fixed short wait, or a step that races the page (reload during a wait). Use roles and test ids, scope locators to their form or card, wait for the state you need, and run the browser tests before you finish. [04, 05, 07, 08, 12]
M2. **Two writers of the same data at once.** Read-then-write without a guard lets two requests (or two parts of one page) both pass a check: two answers started, two status changes, the newer save lost, a safety checklist emptied because two sections each ran `assessRisk`. Guard the write (unique index, conditional UPDATE, advisory lock), and compute shared data once per request (React `cache`). [03, 07, 08, 09, 12, 15]
M3. **Type errors that break `npm run check`**, often in tests (a variable assigned only in a callback, a missing optional field, a narrowed union). Run the typecheck on test files too. [05, 06, 10]
M4. **Text only in English, or Arabic slips.** Visible text hard-coded in a component, English-only error messages from a library, Arabic grammar slips, text without `dir="auto"` where the other language can appear. Every visible string goes through the message files in both languages. Text written in a component now fails the checks (22 December 2026); Arabic wording and `dir` still need your eye. [01, 03, 04, 08, 11, 13, 32]
M5. **Fixing one spot of a problem that appears in many places.** Raw `{{fact}}` codes were fixed in one field per attempt and missed in tools, materials, print view and summary, three times; fixing the shared text helper solved it. Search the whole product for every place first, fix the shared helper or component, and search again before calling it done. [15]
M6. **Handing back a fix without the full checks.** A fix that ran only the tests of what it changed left "Create my guide" disabled and broke all 6 workspace browser tests. Before handing back any fix, run every check, browser tests on phone, tablet and desktop included, and fix what fails. [15]
M7. Arabic matched as substrings or only in one form: check whole words, alef forms (أ إ آ ا), taa marbuta/haa, yaa/alef maqsura, attached و/ب/ال and pronoun suffixes (ه، ها، هم), dual and plural forms. The checks now fail `\b` next to Arabic letters and a hand-written `to_tsquery` (use `buildWordTsQuery`); the other forms still need your own tests. [10, 12, 13, 14, 26, 59, 62]
M8. Invisible or look-alike characters defeat checks: run NFKC, strip zero-width and bidi marks, harakat and tatweel before testing text; fold Arabic-Indic and Persian digits. The checks now run every new word filter with hidden characters in its own words, and fail a pattern that strips only some of them (U+2060, U+061C and U+00AD were missed). [10, 12, 14, 26, 62]
M9. Numbers and units: `25` inside `25.4`, a range dash read as minus (`10–12`), unit words in other spellings (`metres`, `N m`, `12v`, `كيلوفولت`). Match on token boundaries. [10, 13]
M10. Raw `{{fact:ID}}` and `{{check}}` codes left in shown or spoken text. Every field that can hold them (titles, goals, tools, materials, print view, read-aloud) goes through `resolveTokens`/`RichText`. [15]
M11. Safety word lists too broad or too narrow: an exception that hides a real danger, a safe make-safe step deleted, a hands-on verb missed ("take ... off", "undo"). Test both directions in both languages. [13, 14]
M12. Changing files outside the brief, or other tasks' tests or lessons, just to make checks pass (for example adding pictures to lessons to pass a content test). Report the failure instead; known failures are listed in `KNOWN-FAILURES.md`. [15, 63]
M13. Claiming in REPORT.md that something is fixed everywhere when only some places were changed. List the exact places. [15]
M14. Weakening a check: `.skip`, `eslint-disable`, `@ts-ignore`, a lower limit. The guard flags these; give the reason or do not do it. [12, 15]
M15. **Testing the shape, not the meaning.** Tests checked that labels stay inside a picture and do not overlap each other, but not that a label is clear of lines and arrows, or that a marker sits on the side it names. Test what a picture or output means, and look at a rendered picture in English and Arabic. [16]
M16. **One example per rule.** Each fix attempt tested one more Arabic refusal form, so each fix covered only that form and the loop ran out (ف/و in front, pronoun on تقديم, then ة to ت on مساعدة). When a word or phrase check misses one form, test the whole set at once in one table test: prefixes, every pronoun, ة/ت, harakat, tatweel, hidden marks, other common wordings, and look-alikes that must not match. [18]
M17. **New lint warnings counted as a pass.** An unused variable or constant left by the change passes lint with 0 errors (`problemsFromInput`, `ELECTRICAL_CONTEXT_RE`). Remove new unused code. From 20 December 2026 the checks enforce this: "lint warnings compared with main" fails when a changed file has more warnings of a rule than on main, and names each new one (in wf-check, GitHub's checks and the agent's quick check). Fix them; never switch a rule off. [16, 18, 22]
M18. **Numbers and units in Arabic text not checked as shown.** A Latin unit or list number in right-to-left text shows as "cm 40" or "العرض .1". Test the Arabic string as shown: Arabic unit words, or bidi marks around the number. [16]
M19. **New screens tested in English on desktop only.** Run each new browser flow in Arabic and on phone and tablet too. [16, 18]
M20. **A test that skips quietly** (for example when Python is missing) proves nothing in CI. Make the skip visible, or fail when the tool is missing in CI. [18]
M21. **Real-looking examples, flexible matching.** Example and test data reads like what a real user types (a few sentences with real details), and required words accept several wordings, not one exact phrase. [20]
M22. **Checked links only.** Every manual or source link opens the right page, checked; never a company home page. Drop a link you cannot check. [20]
M23. **Never bend content to pass a check.** Keep translations and example texts faithful; fix the check or report the false alarm. [20]
M24. **Small files, no silent errors.** Split large files by job; never catch an error and ignore it without a log. [20]
M25. **Use the app's own path.** Buttons and actions go through the existing route and service, not a shortcut. [20]
M26. **Don't hide app bugs in tests.** Fix the bug or report it; no reload, extra wait or retry to get past it. [20]
M27. **Links from the brief, never a home page.** Use the exact, already-checked links the brief lists for its facts. A company home page, a general portal or a search page is never a source (a "PP-R technical info" link that was only the maker's home page). Open any other link you add and read that it states the fact. [20, 21, 23]
M28. **First-person, realistic examples.** Examples and test data are a real person's problem in their own words, with a real symptom and the model, size or marking where it matters ("My Bosch WAN28281GB shows E18 and stops with water in the drum"), not a one-line title. [20, 21]
M29. **The learner is an adult.** Keep safety strict for genuinely dangerous work and keep every safety rule and word list, but never write "ask an adult" or treat an ordinary owner's task (resetting a tripped breaker, closing a stop valve, checking tyre pressure) as off-limits. Too much caution is a mistake too. [21]
M30. **Quizzes you can pass without reading.** Every wrong option is a mistake a real beginner might make about the same part, symptom or step, as long and serious as the right answer: never a joke, an unrelated part or an impossible effect ("an overfilled washer reservoir" for a spongy clutch). The right answer is taught in the lesson, is not the longest or shortest in 3 or more questions of a lesson, and sits in at least three positions per lesson; Arabic options match the English. [31, 33] The lesson checker (`scripts/academy/check.ts`, `npm run check`) now FAILS a lesson file whose right answers use fewer than 3 positions or are the longest option in 3 or more questions, and warns when they are the shortest in 3 or more (owner, 20 December 2026). Run it before you finish.
R1. Arabic words ending in ة change it to ت before an attached pronoun (مساعدة, مساعدته, مساعدتك): matching the bare word plus a suffix misses them. Normalise with the shared `normalizeSafetyText` and list the ت-forms with every pronoun (ك ه ها هم هن كم كما كن ي نا), with tests for each. [18]
R2. An Arabic phrase check that starts at a word (لا, لم) misses it when ف or و is attached in front (فلا، ولا): allow the attached conjunction before the first word, with a test. [18]
R3. Diagram labels drawn on top of a line (edge labels centred on their arrow) are crossed out and hard to read; give labels a background or place them off the line, and look at a rendered picture in both languages before finishing. [16]
R4. Markers on a measured shape placed by list position instead of the side being measured ("Height" pointing at the bottom edge); a measurement picture must point at the real side, or say which side in the spec. [16]
R5. Do not handle "not" by deleting the words after it: a fault is often described with a negation ("does not drain", "لا تصرف"). Keep negated words with a "not:" mark so "not draining" matches "not draining" but never "draining" or "leaking". [29]
R6. Removing a quoted name or value from text: never `split(literal).join('')` or an unanchored regex; anchor both ends on letter/digit boundaries so "ali" does not cut "quality" and "seal" does not cut "sealant". [29]
R7. Widening a word window to catch one missed phrasing (a connector before or after the pair) without testing the safe sentences that now fall inside it, such as protective advice ("avoid contact with", "protect your eyes from") and general warnings ("is harmful to"): for every widened match, add tests for the safe wordings it newly reaches. [17]
R8. Data said to come from a named table (FAO-56 crop coefficients) must be checked row by row against that table, with the row named (ground cover, frost); a value near the right one is still wrong. [19]
R9. Never call the AI inside a database transaction or while holding a row lock: on PGlite the whole app waits. Save first, then call the AI. [19]
R10. Narrowing a safety matcher to stop false alarms (advice or hazard words) can hide real incidents worded with the same words ("X is dangerous and got in my eye", "I did not protect my eyes and..."): a skip rule must not fire when an incident verb or a negation is present; test those first. [17]
R11. A word rule changed in one language must give the same result for the same sentence in the other language, including through fixed phrase lists. [17]
R12. Every number a code-built prompt block tells the AI to use (pipe classes such as PN8 included) must also be in that guide's allowed numbers, or the claim check flags it and the repair removes it; test by scanning the block with the allowed numbers. [19]
R13. After merging tasks built side by side, check every rule of the brief that reaches another module ("and the assistant too") against the other task's new code: a module added in parallel can quietly miss data this task was asked to feed it. [19]
R14. An "exempt this safe sentence" regex that runs to the end of the field lets a second, unsafe instruction after ";" or "," slip through: split into clauses first and judge each clause alone. [20]
R15. A negation check that looks back to the start of the clause also covers advice after "because", "since" or "you can": end the negation's reach at those words and test a sentence that negates one thing and then gives the forbidden advice. [20]
R16. A test that reloads the page after a step (ticking safety boxes) hides a screen that does not update by itself: assert the next button works without a reload. [20]
R17. While fixing, rerun only the failing tests (for example just the affected browser specs), not the whole 30-minute suite after every change; run the full checks once at the end, before handing back (the owner's rule, 18 December 2026). [20]
R18. Before writing a browser test, read the app code for every screen and gate the journey passes through (for example the safety boxes on a high-risk job), so the test follows the real flow and a missing step is caught in one go (the owner's rule, 18 December 2026). [20]
R19. Exempting a whole clause because it starts with a hand-off to a professional ("Call a licensed electrician to ..., and replace the breaker") lets the reader's own work through after a comma, "or", "so" or "before you": split there too, join back only "who ..." clauses about the professional, and never exempt a clause in which "you" does something. [20]
R20. When a review's instruction lists separators or cases, implement every one or say in the commit why one was left out. [20]
R21. An exception pattern that lets any words come before the professional's name ("or <any two words> utility/person") lets the reader's own verb through ("or open the utility cabinet and reset the breaker"). List the allowed describing words, and test a verb-first sentence for each exception. [20]
R22. Never give a client component a React key built from its server data to pick up new props: every router.refresh() after an action remounts it and closes what the person has open (a photo panel, a dialog, a click in flight), which made task 10's browser steps fail at random. Key it on the record's id and take changed data in during render. [10]
R23. A browser test that names a lesson as "not written yet" breaks when a lesson task writes it: read the content files to pick one that has no lesson file. [10]
R24. A safety-rule exception added to stop a false alarm in one example ("from the well", "well water", "من الخزان", "رافعة مقص") also hides real hazards worded the same way. Use the example's exact wording as the exception, and add probe sentences that must stay professional-only (going into the well or tank, lifting under a car) in both languages. [20]
R25. A list of accepted words for a required concept must cover the plural and other natural wordings in both languages ("brake" and "brakes", "افصل القاطع" and "أطفئ القاطع"): the matcher wants whole words, so each form is its own entry. [20]
R26. A safety trigger must match whole words only. Test that it does not fire inside a longer word ("أساس" in "أساسيات", "under the car" in "cartridge", "بئر" in "كبير") and that it still fires on its plural, dual, pronoun and attached-prefix forms ("فراملها", "خزانًا", "بالبئر", "braking"). [13, word list]
R27. Rule exceptions are blanked out as plain text before matching, so an exception hides every danger worded with the same words ("parking brake set" also hid "parking brake set but it does not hold"). Use the lesson's exact wording, and for each exception add a danger test that contains the same words plus a real failure, in both languages. [13, word list]
R28. When you shorten a source sentence for user-facing safety text, keep who does what: "services are contacted on a normal number" is not "services use a normal number". Check the wording against the source in both languages. [13, Canada note]
R29. A word rule that matches a verb when the object appears anywhere later in the sentence flags safe text ("start your observation at the gas meter") and misses other word orders ("turn the valve on"): require the object within a few words of the verb, test both word orders, and test safe sentences too. [21]
R30. Practical tasks must undo every change they ask for (a closed main valve is opened again) and every marking point must be something the required photos or notes can show. [21]
R31. A source page can still answer and yet no longer hold the fact: the CIA World Factbook was retired on 4 Feb 2026 and every page now shows a farewell article. Open each source and read that it states the fact; a link check that only sees the page answer misses it. [23]
R32. Catching a failed AI call and treating it like a bad answer saves the original text as a "translation" and retries every field: when the call itself fails, retry the call once and then fail the job; retry per field only for answers that fail the checks. [23]
R33. A dash with a space before it and none after it ("at -5°C") is a minus sign, not a range: a range rule that ignores spaces drops real minus signs. [23]
R34. فدان (feddan, about 4,200 m²) is not an acre: write إيكر for acre in Arabic and never map one to the other. [23]
R35. Arabic plural messages need two/few/many forms, not only one/other ("عنصران", "11 عنصراً"). The checks now fail a count without them. [23]
R36. A browser privacy check where the second person lacks the filter (country, city) passes without proving anything: give the second person the same filter so a leak would show. [23]
R37. Every new per-user rate-limit key must be deleted in the module's user-data delete hook and checked in the every-table test. [23]
R38. A wording change made by find-and-replace across a content file must be reread in every place it landed: it can split a phrase ("للوحة من الأمام مباشرة البيانات") or carry the wrong meaning into another item ("before and after cleaning" in a watering task). [21]
R39. When a regex is tightened (word boundary, distance limit), rerun the cases the old version caught, plurals included, so the fix does not quietly drop them. [21]
R40. A reviewer that asks for changes must not also push its own fix commit: the workflow records it as a separate fix round and uses up one of the three Opus fixes. [21]
R41. Quiz wrong options that name an unrelated part or an impossible effect (a washer reservoir for a slipping clutch) let anyone pick the answer without reading: every wrong option must be a real mistake or belief about the same part or symptom. [31]
R42. A test that checks a content folder holds exactly one level's files breaks as soon as the next level is written into the same folder: check against the syllabus, not against a fixed level. [31]
R43. A quiz answer must be taught in the lesson text; if the reason only appears in the answer (the hybrid jump-start converter), add it to the text or change the question. [31]
R44. Every wrong quiz option must be a belief a real beginner could hold; a wrong option that is impossible or a joke ("the fan cools gas into pools") gives the answer away, and so does a right answer that is the only short or only long one. [33]
R45. Quiz answers must not follow a fixed position pattern (1,3,1,3,1); spread the right answer over at least three positions in each lesson. [33]
R46. A step that tells people what not to do alone ("don't lift covers without tools") reads as permission to do it with tools; say who does it instead ("leave covers closed for the specialist"). [33]
R47. A reviewer screen that lists every submission also shows reviewers who are learners their own work, including private reviewer-only data (AI pre-check). Leave the viewer's own items out of the list and give 404 on their detail, not only refuse the decision. [22]
R48. A "public" interface built by filtering whole categories still carries private parts inside them (reviewer user ids, items the holder hid). Build a separate public shape, field by field. [22]
R49. An ICU `zero {…}` branch never fires in English. Use `=0 {…}` when a zero message is needed, and check both languages give the same meaning for 0. [22]
R50. An index declared in the Drizzle schema must also be created in the migration. Tests run on the migrations, so a missing index goes unnoticed. [22]
R51. A caption or label passed as a zoomable viewer's `overlay` is drawn on top of the picture and scales with it, so it hides part of the picture at every zoom. Put text beside the picture, never on it. [64]
R52. A rule tested with an input that cannot exist in real data (a picture slot on a `warning` block, which has no picture) passes while the rule never fires. Build test content in the real shape and check the rule fires on the real lessons. [64]
R53. Removing duplicates by a key that repeats across lessons or folders (a bare file name such as `steps-3-2.webp`) merges different items: include the lesson or full path in the key and in what people see. [64]
R54. One screen that formats some numbers with `Intl.NumberFormat('ar-JO')` and passes others raw to next-intl shows Arabic-Indic and Latin digits side by side; format all numbers on a page the same way. The checks now fail `ar-JO` and other locales with Arabic-Indic digits: use `ar`. [64, 26]
R55. A SQL prefilter added beside JS matching must normalise the same way in SQL (Arabic-Indic digits, alef forms, case), or it drops rows the JS check would accept: `regexp_replace(lower(text), '[^a-z0-9]', '')` deleted ٢٨٢٨١ instead of folding it. Use the shared SQL normaliser and test with Arabic-Indic digits. [24]
R56. Never build one sentence from two translated fragments joined in a component ("We understood: X" + ", codes: " + codes); use one message with placeholders or rich tags so each language keeps its own word order. [24]
R57. A test that counts content (modules, practicals) with a fixed number breaks as soon as a new syllabus file adds level 1-2 modules: count from the syllabus files and check that each module has what it needs. [34]
R58. A lesson syllabus that adds level 1-2 modules in a launch field needs two practicals per new module in `practicals.json`, or task 21's checks fail. [34]
R59. In Arabic, write the plural of a rubber seal as الحشوات, not جِلد, which readers take as "skin" or "leather". [34]
R60. A test that needs a module with few quiz questions must make that module small itself (draft the other lessons) rather than rely on a real module staying small, because new syllabus files add lessons to it. [36]
R61. In electrical and gas practicals and exercises, write observe-and-record steps without hands-on verbs, even negated ones ("open only the outer door", "nothing was unplugged"): the check reads them as hands-on work. [36]
R62. In Arabic, call a cable gland حلقة إحكام or جلبة, not جلدة, which reads as "skin" or "leather". [36]
R63. Never tell learners to store farm chemicals "uphill": away from homes, food, feed and water, never above or upslope of them. [38]
R64. A picture brief must not name things that carry print or numbers (seed packets, labelled bottles, receipts, open notebooks, thermometers, scales); ask for plain, blank or turned-away ones. [38]
R65. A wrong quiz option that is partly true ("covers reduce evaporation") is not a wrong answer; pick beliefs that are false. [38]
R66. Do not call hot-climate bark sunburn "summer sunscald"; sunscald names a winter injury. [38]
R67. In Arabic farm lessons a hoe is معزقة (not فأس, an axe) and a mower is جزّازة (not حصادة, a harvester). [38]
R68. Arabic lesson text often drops one item of an English list; compare lists item by item. [38]
R69. A test that looks for one lesson in a paged list must filter by that lesson's field: a new field that sorts first pushes it off page 1. [38]
R70. A form component (such as a profile form shown on demand) rendered inside another `<form>`: the browser drops the inner form and its button submits the outer one. Render it next to the outer form, and cover the flow with a browser test. [25]
R71. A badge or counter that shows a plural sentence: Arabic dual and singular forms carry no digit. Show the number itself and give the sentence to screen readers. [25]
R72. Paste wax is a surface finish, not a penetrating oil; name each finish's own cleanup solvent (alcohol for shellac). [41]
R73. A safety line that says "test on scrap" must match the exercise; never send learners to test on furniture. [41]
R74. Concealed hinges have three adjustments, not always three screws on the arm; do not count screws a model may not have. [41]
R75. Do not say every bonded wheel has an expiry date; many resin-bonded wheels do, vitrified ones usually do not. [43]
R76. Count the items before writing "five parts" or "three checks"; the agent's numbers were wrong three times. [43]
R77. In gas or electrical practicals, avoid Arabic action verbs (سحب, فك, وصل) near gas words even inside part names. [43]
R78. A test must hold when any academy field gets lessons, because a new lesson set lands every few days. Never assume that a field has no lessons, a fixed number of them, or that a lesson, field or category stays inside a capped or paged list. Read the count from the content files, look up an unwritten lesson from the files (and skip that step when none is left), or build the case in a temporary content folder. [41]
R79. Do not close a queue item without settling its content: a warning on a waiting post must leave it in the queue, and correcting or deleting content must close its old cases. [26]
R80. Do not offer an action for a type of content that cannot show its effect (for example, "limit" on a comment that has no place for the warning). [26]
R81. Do not give every field of a form the same label; test the labels by name. [26]
R82. When the AI writes text a person will read, tell it that person's language. [26]
R83. When counting repeated words, leave out filler words and count copied text once. [26]
R84. Product code never checks whether it runs under a test. [26]
R85. When an action is refused for one state ("waiting"), list every other state of the same content (turned down, removed, hidden by reports) and test the action in each. [26]
R86. A test about two actions at once must require the exact number that may succeed, never compare the result with itself. [26]
R87. An action that leaves the content in the same state must not delete the reason for that state or use up the author's only review request. [26]
R88. Never edit a migration file that was already applied, not even to repair its order; add a new file, and test it on a database that already holds data. [27]
R89. Test a job that calls the AI through the real AI wrapper with the scripted provider; a hand-made AI object in a test hides a schema that cannot be sent. [27]
R90. A Playwright `.first()` can pick an element inside a closed dialog; start from the visible section. [27]
R91. A hidden item must stay hidden through every action that changes its state (edit, restore, write again): test after each one what a reader can open, not only the status. [27]
R92. When an action is allowed only in some states, compare that list with the states in which readers can see the item; hiding must work in all of them. [27]
R93. When a fix changes who can see something, read every sentence and message on that screen again: a note such as "readers keep seeing the published version" must follow what readers can really open, not only the status. [27]
R94. Inverter and power-board capacitors can stay dangerously charged for many minutes; never write "briefly". [35]
R95. In Arabic appliance lessons a door gasket is جلدة, plural جلدات; "جلد" means leather. [35]
R96. "Flammable" is قابل للاشتعال; "مشتعل" means already burning. [35]
R97. Advice to note a fault code before switching off needs its exception: smoke, sparks or water, cut the power first. [35]
R98. Fused test leads are مجسات مزودة بمصهرات in Arabic; "منصهرة" means melted. [37]
R99. Never advise a wind-sheltered place for a generator: still air holds carbon monoxide. [37]
R100. An emergency lesson about electric shock must say to check breathing and start CPR once the power is off. [37]
R101. A panel slot without its cover is a danger, never a harmless quiz option. [37]
R102. Long metal pipes near overhead wires are carried low and level, never upright. [39]
R103. Growing medium or plants with root disease never go to a small compost pile: bag them and take them away. [39]
R104. "Never mix bleach with other cleaners" holds everywhere, not only indoors. [39]
R105. Spider mites are الحلم (العنكبوت الأحمر) in Arabic; العناكب are helpful spiders. [39]
R106. A hoe is معزقة, not فأس; a rubber grommet is حلقة إحكام, not جلدة; sorghum is سورغم, not ذرة علفية. [39]
R107. A handheld router's bit turns clockwise seen from above; feed counter-clockwise around outside edges. [42]
R108. Boards cup because their two faces shrink by different amounts, not because of which face dries first. [42]
R109. Sapwood is الخشب النسغي in Arabic, never عصارة (sap); a steel post base is قاعدة, never حذاء (shoe). [42]
R110. "Suspected dry rot" is ما يُشتبه بأنه تعفن جاف; never "suspected of dryness". [42]
R111. "Never enter a tank alone" is wrong: a beginner never enters a tank or cistern, with or without a helper. [40]
R112. First aid for a chemical splash starts with running water at once, then the phone call. [40]
R113. Never tell a beginner how to look for a hydraulic leak, not even with cardboard: stop, tag out, call a mechanic. [40]
R114. Sterile or treated sample bottles from a lab are never rinsed. [40]
R115. Acidosis: the pH falls and acidity rises; in Arabic ترتفع الحموضة, never تنخفض. [40]
R116. Never tell a learner to feel a motor by hand for heat, least of all near water. [40]

# MISTAKES-CHECK.md: REQUIRED, CHECKED BEFORE THE TESTER (ON GITHUB) OR BY THE REVIEWER
Before you finish, save /home/runner/work/sanad_project/sanad_project/.wt/sanad-28-hardening/.handoff/MISTAKES-CHECK.md next to REPORT.md and LOGBOOK.md. On GitHub a gate reads it as soon as you stop: if it is missing, skips an item, or an answer is vague, the round fails and goes back to you before the tester or the checks run. Elsewhere the reviewer checks it the same way.
One table row for EVERY item above, by its id, in this form:

| Item | Status | Proof or reason |
|---|---|---|
| M1 | avoided | tests/e2e/expert.spec.ts: every locator uses getByRole or a test id scoped to its form; no fixed waits; wf-check run 4 passed the browser tests |
| M2 | n/a | This task writes no data: it only adds a read-only help page, so two writers cannot meet |

Rules for each row:
- Status is exactly `avoided` or `n/a`.
- `avoided`: say what you did for this item, and name the product file or test that shows it (its path from the product folder, for example src/modules/guides/prompts.ts), or a wf-check run that passed when the item is about the checks. The file must exist.
- `n/a`: say in a sentence why this task cannot make this mistake (what the task does not touch). "Not relevant" alone is not a reason.
- Answer each item for itself: the same text copied to several items, "see above" or "same as M3" fails.
- If checking an item shows you did make the mistake, fix the work first, then answer.
