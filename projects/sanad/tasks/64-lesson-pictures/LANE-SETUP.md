# Part B: the agent's picture lane and the picture review

Not for the task 64 worker. An Opus helper in Claude Duet does this after Part A (BRIEF.md) is merged, the same way
the Antigravity lessons lane was set up: it changes `.agents/REMOTE-AGENT.md`, `scripts/agent-quick-check.sh`, the
"Agent change log" and "Agent PR opener" workflows and their scripts, the lesson tester's branch filter,
`projects/sanad/ANTIGRAVITY-SETUP.md`, and the "Now" part that `wf.sh status` writes. Written 20 December 2026; the
owner chose the four picks at the end the same day ("Go with those picks").

**Built (20 December 2026, Opus helper in the main chat, branch `claude/project-thread-lhiaro`; waits for review and
merge).** Where each part is: the lane's rules in `.agents/REMOTE-AGENT.md` ("Pictures lane", and the Usage step of
"The run log"); `scripts/agent-picture-convert.mjs` (the conversion of step 6, with sharp instead of Pillow);
`scripts/change-log-pictures.mjs` (step 3's rules, used by `scripts/change-log-check.mjs`); `scripts/agent-quick-check.sh
pictures` (step 9); `scripts/agent-pr-opener.py` (titles, no lesson tester); the Usage part in
`templates/AGENT-RUN-LOG.md` and its cost-log row in `scripts/costs.py` (step 11); the "Pictures lane" line of the
status (`scripts/wf.sh`); the owner's steps and the review in `projects/sanad/ANTIGRAVITY-SETUP.md` ("Lesson pictures").
Tests: `scripts/agent-pictures.test.sh` and the pictures part of `scripts/change-log-check.test.sh`, both in the
self-test. Choices made while building:
- Conversion uses the product's own sharp (`scripts/agent-picture-convert.mjs`), so the agent installs nothing:
  centre crop to 4:3, 1024 x 768, WebP quality 75 down by 5 to 40 until at most 220 KB, no metadata, no alpha
  (flattened on white). Below 40 it stops with a plain message and the agent makes the picture again.
- Names: branch `agent/pictures-<YYYYMMDD>-<n>`, run log `<YYYY-MM-DD>-pictures-<n>.md` with the same date and n,
  Task `pictures`, Lane `pictures`. Tasks always start with two digits, so no task can match; `wf.sh task` also
  refuses a name starting with `pictures-`.
- A redo is marked done by the agent itself: when it keeps a new picture for a REDO.json slot, it removes that entry
  (tries 1 only) in the same branch; the change-log check fails a redo picture whose entry stays, a removal with no
  new picture, any added or edited entry, and any `tries: 2` entry touched. A skipped redo stays in REDO.json.
- The review's rejections (delete + REDO.json entry) go in one commit of the reviewer's own, pushed to main in the
  same push as the merge (so a rejected picture is never on main alone), not on the branch: on the branch, "Agent
  change log" would fail on the reviewer's commit.
- The agent copies `briefHash` from the queue and never computes it; the check's own slot and hash code is tested
  against `pictures.ts` on every real lesson.
- The agent claims its branch only after the queue shows work (an empty queue: no push, nothing written).
- Usage: one quota try per run, `timeout 60 agy usage </dev/null | grep '^Gemini'` (the command `wf.sh quota` uses on
  the PC); if it shows nothing, the exact line "quota: not visible (read Antigravity Settings > Models)". The change-log
  check requires the Usage part only in the pictures lane (with "pictures made" equal to the pictures the branch adds
  or replaces), so lesson runs already under way are not failed for it; their rows appear once they write one.
- The cost log reads merged run logs only (as it does for everything else); "Costs" now also starts when a run log
  reaches main. Counts and quota go in the result column (COSTS.csv has no notes column); queue wait is "n/a".
- Agent workflows that need the merge base ("Agent change log", "Agent PR checks", the tester's gather job) keep full
  history but now clone with `filter: blob:none`, so old picture contents are not downloaded; the opener's checkout
  was already shallow. "Costs" keeps a full clone (it ran 20 s faster that way on today's history).

## Why pictures are a lane of their own (the owner asked: why not make them in the lesson run?)

Making pictures in the same run that writes a lesson looks faster, and it was weighed seriously:
- For it: one run, the writer knows the lesson best, and the picture arrives with its lesson.
- Against it:
  1. **Wasted pictures.** The Opus review of a lesson pull request often rewrites briefs, moves blocks or drops a
     slot. Every picture of a changed slot is then wrong and must be thrown away (Part A's check fails on it).
  2. **Lesson writing slows or stops.** A lesson task already fills a long run. About 90 pictures more (a task has
     about 30 lessons of 2-6 slots) can use up the five-hour limit halfway, and a run cut off mid-lesson leaves
     nothing usable.
  3. **The review gets heavy.** The DeepSeek lesson tester cannot see pictures, so every picture would land on the
     Opus review of an already large pull request, together with the lessons (about 14 MB of pictures per task).
  4. **A rejected picture blocks good lessons.** One bad picture would hold up the merge of 30 good lessons, or
     force the review to strip pictures out by hand.
- **Pick: a separate picture lane that makes pictures only for lessons already merged**, in runs that would otherwise
  do nothing (below). A lesson task's pictures can start as soon as its lesson pull request merges, so the delay is
  about one review.

## The lane

1. **When it runs.** In a run whose prompt says `Lane: lessons`, the agent first does the lessons lane as today. If
   that lane has no free task or already has its two open pull requests (today the run stops and writes nothing),
   it does one picture batch instead, if no pictures pull request is open or unfinished. A run whose prompt says
   `Lane: pictures` does only a picture batch (for an extra night automation, owner's choice). Never more than one
   open pictures pull request.
2. **Branch.** `agent/pictures-<YYYYMMDD>-<n>` (n = 1, or one more than the last pictures branch that day in the fork
   or as a Sanad pull request). The opener, the change-log check and the tester recognise the lane by the
   `agent/pictures-` prefix. Never name a task so that it starts with `pictures-`.
3. **Area.** Only `projects/sanad/product/content/academy/pictures/`, plus the run log and its `AGENT-RUNS.md` row.
   The change-log check fails the pull request on any lesson file, on any change to an existing manifest entry, and
   on deleting a picture, except: deleting a stale picture (the check of Part A names it) and an entry listed in
   `REDO.json` being replaced.
4. **Which slots, and what the agent reads (lean on the owner's Gemini quota; owner, 20 December 2026).** On a fresh
   copy of `upstream/main` (merged lessons only), the agent runs
   `npx tsx scripts/academy/picture-queue.ts --limit <cap> --out .picture-queue.json` (Part A, step 9) and works from
   that list alone: slot, lesson, file name, English brief and its hash, alt text, safety flag and the 300 characters
   of text the picture sits on. The list already holds redos first, the order (field, level, lesson), whole lessons
   only, and leaves `tries: 2` redos to the owner's editor. Each run the agent reads only the lane rules in
   `.agents/REMOTE-AGENT.md` (a short "Pictures lane" section of its own) and that list: never whole lessons,
   `PLAN.md`, task briefs, other `.md` files or the rest of the repository. It opens a lesson file only when a slot's
   brief and context leave the picture unclear, and then only that one lesson. `.picture-queue.json` is never
   committed.
5. **Cap per run.** 30 pictures (owner's pick), and 12 in the very first run, so the owner can read the plan's quota
   (Antigravity Settings > Models) before and after and see what a picture costs. Stop before a lesson that would
   pass the cap. The run log records start and end times and the number made.
6. **Making one picture.** Prompt built from the slot's English brief (the Arabic brief describes the same picture):
   "Photorealistic photograph, natural light, landscape 4:3. <brief>. Setting: an ordinary home, garage, workshop or
   farm of the kind found in Jordan and the region, with no landmark. People: adults; faces out of frame or out of
   focus. Correct protective equipment where the task needs it. Strictly no text, letters, numbers, labels, signs,
   screens with writing, logos, brand marks or watermarks." Convert (built: `scripts/agent-picture-convert.mjs`, sharp, not Pillow) to WebP 1024 x 768 (crop to 4:3 from
   the centre, then resize), quality about 75, no metadata (do not pass `exif`, `icc_profile` or `xmp`), at most
   220 KB (lower the quality in steps of 5 until it fits).
7. **The agent checks each picture before keeping it**, by looking at it against the brief, the alt text and the
   `context` from the list (the lesson itself only if the list left it unclear, step 4):
   - it shows everything the brief names, from its angle, and the parts look right for the trade (shapes, colours,
     wire colours and fittings as the lesson describes them);
   - no text, numbers, letters, logos, brand shapes or watermarks anywhere, even blurred;
   - protective equipment as the step needs it; no unsafe act shown as correct (a hand near a live part, a car held
     only by a jack, chemicals without gloves, a ladder used wrongly);
   - hands and tools look natural (no extra fingers, melted or merged tools); nothing gory or frightening; no child
     doing risky work;
   - the alt text still describes it.
   If any point fails, make it again with the prompt sharpened for that point, up to 3 tries in all; still failing:
   skip the slot and list it in the run log under "Not made" with the reason. Never keep a picture "good enough".
8. **Files.** Save `steps-<b>-<s>.webp` or `image-<b>.webp` and the entry in the lesson's `pictures.json`, with
   `brief` computed exactly as Part A's `briefHash` (first 16 hex of SHA-256 of the English brief, trimmed, runs of
   whitespace collapsed to one space). Never commit the conversion's source JPEG or any test picture
   (`test-picture.png` from the owner's test stays uncommitted; delete it from the agent's copy).
9. **Quick check.** `bash scripts/agent-quick-check.sh pictures`: runs Part A's picture test and check script only.
10. **Run log.** As for lessons: one row per added or deleted file in "Files changed".
11. **Usage on every run (owner, 20 December 2026: "Can usage be documanted when the task run").** The run log gets a
    "## Usage" part, and the cost log (`projects/sanad/COSTS.md` and `.csv`, through `scripts/costs.py`, as other
    runs are logged) gets one row per agent run, pictures lane and lessons lane alike: start and end time in UTC,
    pictures made, redo tries, pictures the agent rejected itself, slots skipped, and the plan quota before and after
    if the agent can read it inside its machine. Part B tries once whether any command there shows the quota and
    writes down whether it works; if it does not, the run log says "quota: not visible (read Antigravity Settings >
    Models)", so the owner knows where to look. The PR opener or the change-log job copies these numbers from the
    run log into the cost log on GitHub, so the agent never edits the cost log itself (hard rule 2).

## On GitHub

- **Agent PR opener:** opens pictures pull requests like lesson ones, titled `[sanad/pictures] agent run <n>
  (pictures)`, and does not start the lesson tester for them.
- **Agent change log:** lane `pictures` with the area and rules of step 3.
- **Agent PR checks:** unchanged (Part A's unit test checks every manifest and file).
- **Repository size:** about 120 KB a picture, about 300-350 MB when all 2,700 slots have one. Checkouts in the
  workflows and the agent's clone stay shallow (`fetch-depth: 1`) where they are not already.

## The review (one Opus review per pictures pull request, Claude Duet credit)

1. Wait for "Agent change log" and "Agent PR checks" to be green.
2. Check out the branch and run `npx tsx scripts/academy/picture-sheets.ts --out <tmp> --files <the changed
   pictures.json>`. Look at every sheet (every picture with its brief), and at full size every picture `safety.md`
   lists and any that looks doubtful on the sheet. Use the checklist of step 7, and the lesson text around the slot.
3. A picture that fails: delete it and its entry on the branch, and add it to `REDO.json` with the reason in one
   plain sentence (`tries: 1`, or `tries: 2` if it was already a redo). Never edit a lesson in a pictures pull
   request, and never send the batch back.
4. Merge. In the report: made, approved, rejected (with reasons), and the Run usage line with `started=<UTC>`.
5. Rough cost: about 30,000-50,000 Claude tokens per 30-picture batch (3 sheets, a few full-size pictures, reading
   and merging); about 90 batches for the whole academy. Larger batches cost fewer tokens per picture.
6. After merging, nothing reaches the app until an admin presses "Add them to the lessons" on "Pictures wanted" (or
   runs `scripts/academy/import-pictures.ts`) wherever the app runs. Say so in the first few batch reports.

## Owner's choices (decided 20 December 2026: the picks in bold)
1. Pictures in the lesson run, or **a separate picture lane in otherwise idle runs, from merged lessons only**.
2. Cap per run: **30 pictures, 12 in the first run**; or another number.
3. A night automation with `Lane: pictures`: **not yet**; add one only if pictures fall far behind the lessons.
4. Paid image API (`PAID-FALLBACK.md`): **off**; built only if the owner asks and agrees to its cost.
