#!/usr/bin/env bash
# Tests the workflow engine with a scripted stand-in worker. Uses no AI and no quota.
# Runs in a throwaway copy under .wt/, so real projects are not touched.
set -uo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
T="$SRC/.wt/selftest-$$"; mkdir -p "$T"; trap 'cd "$SRC"; rm -rf "$T"' EXIT
cp -r "$SRC/scripts" "$SRC/templates" "$SRC/workflow.conf" "$SRC/.gitignore" "$SRC/.gitattributes" "$SRC/.github" "$T/"
mkdir -p "$T/.claude/agents"; cp "$SRC/.claude/agents/supervisor.md" "$T/.claude/agents/"
cd "$T" || exit 1
export GIT_AUTHOR_NAME=test GIT_AUTHOR_EMAIL=t@localhost GIT_COMMITTER_NAME=test GIT_COMMITTER_EMAIL=t@localhost
git init -q -b main . && git add -A && git commit -qm start
cat > scripts/workers/mock.sh <<'M'
D="projects/demo/product"; P=.handoff/PROMPT.md
grep -q MODE-CRASH $P && { echo "quota exceeded"; exit 7; }
grep -q MODE-NOREPORT $P && exit 0
[ -f "$WF_ROOT/slow" ] && sleep 3
if grep -q 'MERGE CONFLICTS' $P; then printf 'both\n' > $D/shared.txt
else grep -q MODE-SHARED-A $P && echo A > $D/shared.txt; grep -q MODE-SHARED-B $P && echo B > $D/shared.txt; fi
grep -q MODE-OUTSIDE $P && echo bad >> workflow.conf && echo x > evil.txt
grep -q MODE-SNEAKY $P && echo bad >> workflow.conf && git add -A && git -c user.name=x -c user.email=x@x commit -qm sneaky
log="$D/log $(basename "$PWD").txt"; grep -q MODE-PLAIN $P && log="$D/log with space.txt"; echo round >> "$log"
grep -q 'REVIEW OF YOUR EARLIER WORK' $P && echo fixed > $D/fixed.txt
echo "did it" > .handoff/REPORT.md; echo "| 1 | x |" > .handoff/LOGBOOK.md
M
sed -i 's/^WORKER=.*/WORKER="mock"/; s/^MAX_REVIEWS=.*/MAX_REVIEWS="2"/; s/^MERGE_GATE=.*/MERGE_GATE="no"/' workflow.conf   # the merge by script has its own test
git add -A; git commit -qm cfg
W="bash scripts/wf.sh"; pass=0; fail=0
ok()  { if eval "$2" >/dev/null 2>"$T/err"; then pass=$((pass+1)); echo "ok    $1"; else fail=$((fail+1)); echo "FAIL  $1"; cat "$T/err"; fi; }
no()  { ok "$1" "! { $2; }"; }
task() { $W task demo "$1" >/dev/null; printf '# Title %s\n\nDepends on: %s\n\n%s\n' "$1" "${3:-none}" "$2" > "projects/demo/tasks/$1/BRIEF.md"; }
review() { printf 'text\n\nVERDICT: %s\n' "$2" > "projects/demo/tasks/$1/round-$3/REVIEW.md"; }

ok "apply sets supervisor model" 'sed -i "s/^SUPERVISOR_MODEL=.*/SUPERVISOR_MODEL=\"claude-fable-5-2\"/" workflow.conf; $W apply; grep -qx "model: claude-fable-5-2" .claude/agents/supervisor.md'
git add -A; git commit -qm model
ok "new project" '$W new demo'
no "bad names refused" '$W new "../x"'
task 01-a MODE-PLAIN
no "blocked until accounts ready" '$W work demo 01-a'
sed -i 's/^STATUS: .*/STATUS: READY/' projects/demo/ACCOUNTS.md
no "blocked while plan has FILL-IN" '$W work demo 01-a'
echo "# Plan" > projects/demo/PLAN.md
task 02-b MODE-PLAIN 01-a
no "dependency enforced" '$W work demo 02-b'
ok "work round 1" '$W work demo 01-a'
no "cannot work while awaiting review" '$W work demo 01-a'
no "no verdict without a review" '$W verdict demo 01-a'
no "product untouched before approval" 'test -f "projects/demo/product/log with space.txt"'
review 01-a "maybe" 1; no "unclear verdict refused" '$W verdict demo 01-a'
review 01-a "CHANGES REQUIRED" 1; ok "sent back" '$W verdict demo 01-a'
ok "round 2 receives the review" '$W work demo 01-a && test -f .wt/demo-01-a/projects/demo/product/fixed.txt'
review 01-a APPROVED 2; ok "approved and merged" '$W verdict demo 01-a && test -f projects/demo/product/fixed.txt && test ! -d .wt/demo-01-a'
no "approved task is closed" '$W work demo 01-a'
ok "dependent task now runs" '$W work demo 02-b'
task 03-c MODE-CRASH; no "worker crash reported" '$W work demo 03-c'
ok "crash recorded as failed" 'grep -q failed projects/demo/tasks/03-c/state'
task 04-d MODE-NOREPORT; no "missing report rejected" '$W work demo 04-d'
task 05-e MODE-OUTSIDE; ok "outside edits discarded" '$W work demo 05-e && test ! -e .wt/demo-05-e/evil.txt && ! grep -q bad .wt/demo-05-e/workflow.conf && grep -q Discarded projects/demo/tasks/05-e/round-1/RUN.log'
task 06-f MODE-SNEAKY; no "outside commit rejected" '$W work demo 06-f'
ok "outside commit removed" '! grep -q bad .wt/demo-06-f/workflow.conf'
task 07-g MODE-SHARED-A; task 08-h MODE-SHARED-B; touch slow
ok "two workers in parallel" '$W work demo 07-g & a=$!; $W work demo 08-h & b=$!; wait $a && wait $b'
rm slow
review 07-g APPROVED 1; ok "first overlapping task merges" '$W verdict demo 07-g'
review 08-h APPROVED 1; ok "overlap detected" '$W verdict demo 08-h; grep -q conflict projects/demo/tasks/08-h/state'
ok "overlap resolved in new round" '$W work demo 08-h'
review 08-h APPROVED 2; ok "resolved task merges" '$W verdict demo 08-h && grep -q both projects/demo/product/shared.txt'
for r in 1 2; do [ $r = 2 ] && $W work demo 05-e >/dev/null 2>&1; review 05-e "CHANGES REQUIRED" $r; $W verdict demo 05-e >/dev/null 2>&1; done
ok "stops after MAX_REVIEWS" 'out="$($W work demo 05-e 2>&1)"; grep -q "Sent back 2 times" <<< "$out"'
ok "--extra allows another round" '$W work demo 05-e --extra'
ok "status page" '$W status demo | grep -q "3 of 8 tasks approved"'
ok "everything committed" 'test -z "$(git status --porcelain -- projects scripts workflow.conf)"'
# GitHub rounds (this copy has no GitHub to push to, so the upload fails after the prompt and job.env are written).
task 09-i MODE-PLAIN; task 10-j MODE-PLAIN
echo opencode-go/deepseek-v4.1-flash > projects/demo/tasks/09-i/SENIOR-TESTER; echo opencode-go/glm-5.3 > projects/demo/tasks/10-j/SENIOR-TESTER
$W work demo 09-i --worker opencode --model opencode-go/deepseek-v4.1-flash --github >/dev/null 2>&1
$W work demo 10-j --worker opencode --model opencode-go/glm-5.3 --github >/dev/null 2>&1
ok "DeepSeek on GitHub may run wf-check" 'grep -q "MAY RUN ONE COMMAND: wf-check" projects/demo/tasks/09-i/round-1/PROMPT.md && grep -qx CHECKS=yes .wt/demo-09-i/.handoff/job.env'
ok "other GitHub models run no command" 'grep -q "CANNOT RUN ANY COMMAND" projects/demo/tasks/10-j/round-1/PROMPT.md && ! grep -q wf-check projects/demo/tasks/10-j/round-1/PROMPT.md && grep -qx CHECKS=no .wt/demo-10-j/.handoff/job.env'
ok "wf-check settings differ only by wf-check" '[ "$(diff scripts/workers/opencode.json scripts/workers/opencode-checks.json | grep "^[<>]" | grep -cv -e "git --version" -e "wf-check")" = 0 ]'
ok "wf-check is allowed only in its own settings" 'grep -q "\"wf-check\": \"allow\"" scripts/workers/opencode-checks.json && ! grep -q wf-check scripts/workers/opencode.json'
ok "DeepSeek tester on GitHub may run wf-check" 'grep -qx TESTER_CHECKS=yes .wt/demo-09-i/.handoff/job.env && grep -qx TESTER_CHECKS=no .wt/demo-10-j/.handoff/job.env'
ok "loop: new rounds build once and the tester fixes (TESTER_FIXES=yes)" 'grep -qx ESCALATE_AFTER=1 .wt/demo-09-i/.handoff/job.env && grep -qx TESTER_FIX=yes .wt/demo-09-i/.handoff/job.env && ! grep -q "^ESCALATE=" .wt/demo-09-i/.handoff/job.env'
# The GitHub loop's next step (the owner's rule of 18 December 2026: 2 worker attempts, then the review; a stronger
# model's try only for a round with ESCALATE). A local bare repo stands in for GitHub, and a stub for gh.
lp="$T/.wt/loop"; mkdir -p "$lp/in/worker" "$lp/in/checks" "$lp/bin"; printf '#!/bin/sh\nexit 0\n' > "$lp/bin/gh"; chmod +x "$lp/bin/gh"
git init -q --bare "$lp/o.git"; git init -q "$lp/wt"; git -C "$lp/wt" remote add origin "$lp/o.git"; git -C "$lp/wt" commit -q --allow-empty -m start
echo true > "$lp/in/worker/FINISHED"; echo "RESULT: FAILED" > "$lp/in/checks/PRECHECK.md"
loopnext() { ( cd "$lp/wt" && mkdir -p .handoff && echo "# prompt" > .handoff/PROMPT.md &&
    printf 'AUTO=yes\nP=demo\nT=09-i\nROUND=1\nMODEL=deepseek/deepseek-flash\nATTEMPT=%s\n%b' "$1" "$2" > .handoff/job.env &&
    git add -A && git commit -qm "a$1" && git rev-parse HEAD > "$lp/in/worker/WORK" ) >/dev/null 2>&1
  PATH="$lp/bin:$PATH" bash scripts/github-round.sh next "$lp/wt" "$lp/in" 2>/dev/null; }
ok "loop: a failed 1st attempt gets a 2nd" '[ "$(loopnext 1 "ESCALATE_AFTER=2\n")" = continued ]'
ok "loop: a failed 2nd attempt goes to the review" '[ "$(loopnext 2 "ESCALATE_AFTER=2\n")" = final ]'
ok "loop: with ESCALATE the 3rd try is the stronger model" '[ "$(loopnext 2 "ESCALATE_AFTER=2\nESCALATE=opencode-go/grok-4.7\n")" = continued ] && git --git-dir="$lp/o.git" show cloud/demo/09-i/r1-a3/start:.handoff/job.env | grep -qx MODEL=opencode-go/grok-4.7'
# A run cut by the time limit is restarted at most twice (3 runs of 150 minutes); one that stopped otherwise, 3 times.
echo false > "$lp/in/worker/FINISHED"; echo 124 > "$lp/in/worker/EXIT"
ok "loop: a run cut by the time limit is restarted a 2nd time" '[ "$(loopnext 1 "RESTARTS=1\n")" = continued ]'
ok "loop: after 2 restarts a run cut by the time limit ends the build" '[ "$(loopnext 1 "RESTARTS=2\n")" = final ]'
echo 1 > "$lp/in/worker/EXIT"
ok "loop: a run that stopped for another reason keeps its 3rd restart" '[ "$(loopnext 1 "RESTARTS=2\n")" = continued ] && [ "$(loopnext 1 "RESTARTS=3\n")" = final ]'
echo true > "$lp/in/worker/FINISHED"; rm -f "$lp/in/worker/EXIT"
# A run that writes no new step for WORKER_SILENCE minutes is stopped; one that works, and any run off GitHub, is not.
hg="$T/.wt/hung"; mkdir -p "$hg/root/scripts/workers" "$hg/bin" "$hg/wt/.handoff"; cp scripts/workers/opencode*.json "$hg/root/scripts/workers/"
echo 'WORKER_SILENCE="30"   # note' > "$hg/root/workflow.conf"; echo "# prompt" > "$hg/wt/.handoff/PROMPT.md"
printf '#!/bin/bash\necho "{}"; [ -z "${OLD:-}" ] || touch -d "2 hours ago" "$WF_ROOT"/.wt/logs/*.jsonl; sleep "$NAP"; exit "${CODE:-0}"\n' > "$hg/bin/opencode"; chmod +x "$hg/bin/opencode"
hung() { ( cd "$hg/wt" && rm -rf "$hg/root/.wt" && env "$@" PATH="$hg/bin:$PATH" WF_ROOT="$hg/root" WF_SILENCE_CHECK=1 bash "$SRC/scripts/workers/opencode.sh" ) > "$hg/log" 2>&1; }
ok "hung run: stopped on GitHub, and the log says why" 's=$SECONDS; hung GITHUB_ACTIONS=true OLD=1 NAP=30; c=$?; [ $c -ne 0 ] && [ $c -ne 124 ] && [ $((SECONDS - s)) -lt 20 ] && grep -q "no new step for 30 minutes" "$hg/log"'
ok "hung run: a working run keeps going, with its own exit code" 'hung GITHUB_ACTIONS=true NAP=3 CODE=7; [ $? -eq 7 ] && ! grep -q "Stopped" "$hg/log"'
ok "hung run: nothing is stopped off GitHub" 'hung GITHUB_ACTIONS= OLD=1 NAP=3'
ok "time limit: still exit code 124" 'hung GITHUB_ACTIONS=true NAP=30 WORKER_TIMEOUT=2s; [ $? -eq 124 ] && grep -q "took longer than 2s" "$hg/log"'
ok "loop: older rounds keep 3 attempts" '[ "$(loopnext 2 "")" = continued ]'
# The owner's rule of 20 December 2026: one build; if it fails, the senior tester fixes the code (PHASE=testerfix,
# branch rN-a2t, no worker run), then the review whatever the result. No fresh tester pass any more.
tf="ESCALATE_AFTER=1\nTESTER_FIX=yes\nTESTER=deepseek/deepseek-flash\nTESTER_MODE=tests\nTESTER_CHECKS=yes\n"
ok "tester fix: a failed build goes to the tester's fix step, not to a 2nd worker try" '[ "$(loopnext 1 "$tf")" = continued ] && b=cloud/demo/09-i/r1-a2t/start && j="$(git --git-dir="$lp/o.git" show $b:.handoff/job.env)" && grep -qx WORKER=done <<< "$j" && grep -qx PHASE=testerfix <<< "$j" && grep -qx ATTEMPT=2 <<< "$j"'
ok "tester fix: it gets its own hand-off note, the build's checks and report, and the worker's prompt unchanged" 'b=cloud/demo/09-i/r1-a2t/start; git --git-dir="$lp/o.git" show $b:.handoff/FIX-NOTE.md | grep -q "YOU FIX IT" && for f in LAST-CHECKS.md REPORT.md LOGBOOK.md CHANGED.txt; do git --git-dir="$lp/o.git" cat-file -e $b:.handoff/$f || exit 1; done && ! git --git-dir="$lp/o.git" show $b:.handoff/PROMPT.md | grep -q "auto:begin" && git --git-dir="$lp/o.git" show $b:.handoff/HISTORY.md | grep -q "attempt 1 .*Next: testerfix"'
ok "tester fix: after it, the review comes, pass or fail" '[ "$(loopnext 2 "${tf}WORKER=done\nPHASE=testerfix\n")" = final ]'
ok "tester fix: a round with no tester goes from a failed build to the review" '[ "$(loopnext 1 "ESCALATE_AFTER=1\nTESTER_FIX=yes\n")" = final ]'
echo "RESULT: PASSED" > "$lp/in/checks/PRECHECK.md"
ok "tester fix: a build that passed goes straight to the review" '[ "$(loopnext 1 "$tf")" = final ]'
ok "loop: a passed 2nd attempt of an old round goes to the review (the fresh pass is gone)" '[ "$(loopnext 2 "ESCALATE_AFTER=2\nTESTER=deepseek/deepseek-flash\nTESTER_MODE=tests\n")" = final ]'
echo "RESULT: FAILED" > "$lp/in/checks/PRECHECK.md"
ok "tester rules cover both cases" 'grep -q "^## Running the checks" templates/TESTER-RULES.md && grep -q "^## When you cannot run the checks" templates/TESTER-RULES.md'
# Report-only tester (academy lessons): the worker runs here, the tester and the checks on GitHub (a local bare repo here).
git init -q --bare "$T/.wt/remote.git" && git remote add origin "$T/.wt/remote.git"
task 11-k MODE-PLAIN; printf 'opencode-go/deepseek-v4.1-flash\nreport-only\n' > projects/demo/tasks/11-k/SENIOR-TESTER
$W work demo 11-k >/dev/null 2>&1
ok "report-only: worker is told a tester reads its work" 'grep -q "A TESTER READS YOUR WORK" projects/demo/tasks/11-k/round-1/PROMPT.md && ! grep -q "TESTS BY THE SENIOR TESTER" projects/demo/tasks/11-k/round-1/PROMPT.md'
ok "report-only: round goes to GitHub by itself" 'grep -q "STATUS=\"github\"" projects/demo/tasks/11-k/state && git --git-dir="$T/.wt/remote.git" show cloud/demo/11-k/r1/start:.handoff/REPORT.md'
ok "report-only: job.env asks for no worker and a report" 'j="$(git --git-dir="$T/.wt/remote.git" show cloud/demo/11-k/r1/start:.handoff/job.env)"; grep -qx WORKER=done <<< "$j" && grep -qx TESTER_MODE=report <<< "$j" && grep -qx TESTER_CHECKS=no <<< "$j"'
gh="$T/.wt/gh"; git clone -q --branch cloud/demo/11-k/r1/start "$T/.wt/remote.git" "$gh/wt" 2>/dev/null
bash scripts/github-round.sh worker "$T" "$gh/wt" "$gh/out" >/dev/null 2>&1
ok "report-only: GitHub worker job runs nothing and passes the work on" 'grep -qx true "$gh/out/FINISHED" && [ "$(cat "$gh/out/WORK")" = "$(git --git-dir="$T/.wt/remote.git" rev-parse cloud/demo/11-k/r1/start^)" ] && [ -s "$gh/out/REPORT.md" ]'
( cd "$gh/wt" && mkdir -p ../res && cp ../out/RUN.log ../out/EXIT ../out/REPORT.md ../out/LOGBOOK.md ../res/ && echo "# findings" > ../res/FINDINGS.md && printf -- "- \`npm run test\`: passed\nRESULT: PASSED\n" > ../res/PRECHECK.md &&
  export GIT_INDEX_FILE="$gh/idx" && w="$(cat ../out/WORK)" && git read-tree "$w" &&
  for f in ../res/*; do git update-index --add --cacheinfo "100644,$(git hash-object -w "$f"),.github-round/$(basename "$f")"; done &&
  git push -q origin "$(git commit-tree "$(git write-tree)" -p "$w" -m result):refs/heads/cloud/demo/11-k/r1/result" ) >/dev/null 2>&1
ok "report-only: collect brings back findings, ready for review" '$W collect demo 11-k && grep -q "STATUS=\"review\"" projects/demo/tasks/11-k/state && [ -s projects/demo/tasks/11-k/round-1/FINDINGS.md ] && grep -q "^RESULT: PASSED" projects/demo/tasks/11-k/round-1/PRECHECK.md'
echo '{}' > .claude/settings.json; git add .claude/settings.json; git commit -qm settings
ok "report-only: the cloud reviewer gets the lesson tester's findings" 'out="$(bash scripts/cloud-review.sh send demo 11-k)"; grep -q "LESSON TESTER" <<< "$out" && ! grep -q "SENIOR TESTER" <<< "$out"'
# The owner's rule of 20 December 2026: after a fresh tester pass that added only tests, GitHub ran only a quick check,
# so the review request tells the review to run the full checks once before it approves.
cp projects/demo/tasks/11-k/SENIOR-TESTER "$T/st.bak"; cp projects/demo/tasks/11-k/round-1/PRECHECK.md "$T/pc.bak"
echo opencode-go/deepseek-v4.1-flash > projects/demo/tasks/11-k/SENIOR-TESTER
printf '# Automatic checks, round 1\n\nQUICK CHECK AFTER THE FRESH PASS (the owner'"'"'s rule, 20 December 2026): x\n\nRESULT: PASSED\n' > projects/demo/tasks/11-k/round-1/PRECHECK.md
ok "fresh pass quick check: the review is told to run the full checks once" 'out="$(bash scripts/cloud-review.sh send demo 11-k)"; grep -q "FULL CHECKS BEFORE YOU APPROVE" <<< "$out" && grep -q "after the full checks named above" <<< "$out" && ! grep -q "Do not run the checks again" <<< "$out"'
cp "$T/pc.bak" projects/demo/tasks/11-k/round-1/PRECHECK.md
ok "a full GitHub run keeps the review's old wording" 'out="$(bash scripts/cloud-review.sh send demo 11-k)"; grep -q "Do not run the checks again unless you change code" <<< "$out" && grep -q "without re-running the checks" <<< "$out" && ! grep -q "FULL CHECKS BEFORE YOU APPROVE" <<< "$out"'
echo "# Tester fix guard" > projects/demo/tasks/11-k/round-1/TESTER-GUARD.md
ok "tester fix: the review is told to do the guard check" 'out="$(bash scripts/cloud-review.sh send demo 11-k)"; grep -q "^   TESTER FIX" <<< "$out" && grep -q "GUARD CHECK (required" <<< "$out" && grep -q "git -C .wt/demo-11-k rev-parse HEAD:<path>" <<< "$out" && grep -q "the senior tester its one fix run" <<< "$out"'
rm projects/demo/tasks/11-k/round-1/TESTER-GUARD.md
ok "no tester fix: no guard check wording" '! bash scripts/cloud-review.sh send demo 11-k | grep -q "GUARD CHECK"'
# The owner's rule of 20 December 2026: the review of an app task fixes its own findings; OLD-REVIEW-FLOW keeps the old flow.
ok "app task: the reviewer is told to fix its own findings and run the full checks once" 'out="$(bash scripts/cloud-review.sh send demo 11-k)"; grep -q "^5\. REVIEWER FIXES ITS OWN FINDINGS" <<< "$out" && grep -q "fix what you find yourself" <<< "$out" && grep -q "run the FULL checks once" <<< "$out" && ! grep -q "use VERDICT: CHANGES REQUIRED and turn each" <<< "$out"'
ok "small reads: the review gets its reading list and the diff to read" 'out="$(bash scripts/cloud-review.sh send demo 11-k)"; grep -q "^   READ LEAN" <<< "$out" && grep -qE "every changed line, .*git diff [0-9a-f]{7,} HEAD" <<< "$out" && grep -qE "The work \([1-9][0-9]* files\)" <<< "$out"'
touch projects/demo/tasks/11-k/OLD-REVIEW-FLOW
ok "app task with OLD-REVIEW-FLOW: the review still hands larger problems to the fixer" 'out="$(bash scripts/cloud-review.sh send demo 11-k)"; grep -q "use VERDICT: CHANGES REQUIRED and turn each" <<< "$out" && ! grep -q "REVIEWER FIXES ITS OWN" <<< "$out"'
rm projects/demo/tasks/11-k/OLD-REVIEW-FLOW
cp "$T/st.bak" projects/demo/tasks/11-k/SENIOR-TESTER
ok "report-only lesson: no self-fix wording (lessons keep their own flow)" 'out="$(bash scripts/cloud-review.sh send demo 11-k)"; ! grep -q "REVIEWER FIXES ITS OWN" <<< "$out" && ! grep -q "LEAN RE-REVIEW" <<< "$out"'
# Records on GitHub: a fresh copy of main (as on GitHub's machine) receives the review and approves, with no computer.
rv="$T/.wt/rv"; git clone -q --branch cloud/demo/11-k/r1/records "$T/.wt/remote.git" "$rv" 2>/dev/null
( cd "$rv" && printf 'ok\n\nVERDICT: APPROVED\n' > projects/demo/tasks/11-k/round-1/REVIEW.md && git add -A && git commit -qm review && git push -q origin HEAD:refs/heads/cloud/demo/11-k/r1/review ) >/dev/null 2>&1
run="$T/.wt/run"; git clone -q --branch main "$T/.wt/remote.git" "$run" 2>/dev/null
# Costs pushed its cost pages in the meantime: a clash in generated pages only must not keep the round's records from main.
cc="$T/.wt/cc"; git clone -q --branch main "$T/.wt/remote.git" "$cc" 2>/dev/null
( cd "$cc" && echo "from Costs" > projects/demo/COSTS.csv && git add -A && git commit -qm costs && git push -q origin HEAD:main ) >/dev/null 2>&1
( cd "$run" && echo "from Records" > projects/demo/COSTS.csv && git add -A && git commit -qm records ) >/dev/null 2>&1
( cd "$run" && GITHUB_ACTIONS=true bash scripts/wf.sh gh-records demo ) > "$T/ghr.log" 2>&1
ok "records on GitHub: the review is received and approved there, and main is pushed" 'git --git-dir="$T/.wt/remote.git" show main:projects/demo/tasks/11-k/state | grep -q "STATUS=\"approved\"" && git --git-dir="$T/.wt/remote.git" show main:projects/demo/tasks/11-k/round-1/REVIEW.md | grep -q APPROVED' 
ok "records on GitHub: a clash in the cost pages does not keep records from main" '! grep -q "changed the same records" "$T/ghr.log" && [ -n "$(git --git-dir="$T/.wt/remote.git" log --format=%H --grep="^records$" main)" ]'
ok "records on GitHub: upload notes are kept in git, and gone once collected" '! git --git-dir="$T/.wt/remote.git" show main:projects/demo/tasks/11-k/github.env && [ -n "$(git --git-dir="$T/.wt/remote.git" log --format=%H main -- projects/demo/tasks/11-k/github.env)" ]'
ok "lesson tester rules exist" 'grep -q "You change nothing" templates/LESSON-TESTER-RULES.md'
ok "only the lesson tester may use the web" 'grep -q "\"webfetch\": \"deny\"" scripts/workers/opencode.json && grep -q "\"webfetch\": \"deny\"" scripts/workers/opencode-checks.json && grep -q "\"webfetch\": \"allow\"" scripts/workers/opencode-research.json && grep -q "\"bash\": {" scripts/workers/opencode-research.json && [ "$(diff scripts/workers/opencode.json scripts/workers/opencode-research.json | grep "^[<>]" | grep -cv -e webfetch -e websearch)" = 0 ]'
# auto: a round the tester failed goes back to the worker with the findings and drafts, with no review.
printf '# f\n\nTESTER-VERDICT: FAIL\n' > projects/demo/tasks/11-k/round-1/FINDINGS.md
printf '### S1: x\nOld text: "a"\nNew text: "b"\n' > projects/demo/tasks/11-k/round-1/SUGGESTED-CHANGES.md
git add -A projects; git commit -qm findings
git remote remove origin
$W auto demo 11-k >/dev/null 2>&1
ok "auto: tester FAIL sends the round back by itself" '[ -f projects/demo/tasks/11-k/round-1/TESTER-SENT-BACK ] && [ -f projects/demo/tasks/11-k/round-2/PROMPT.md ] && [ ! -f projects/demo/tasks/11-k/round-1/REVIEW.md ]'
ok "auto: next prompt has the findings and the draft edits" 'grep -q "THE TESTER SENT YOUR EARLIER WORK BACK" projects/demo/tasks/11-k/round-2/PROMPT.md && grep -q "New text: \"b\"" projects/demo/tasks/11-k/round-2/PROMPT.md'
ok "lesson tester ends with a verdict and writes drafts" 'grep -q "TESTER-VERDICT: FAIL" templates/LESSON-TESTER-RULES.md && grep -q "SUGGESTED-CHANGES.md" templates/LESSON-TESTER-RULES.md && grep -q SUGGESTED-CHANGES.md .github/workflows/opencode-round.yml'
# The guard flags changes that can make the checks prove less.
g="$T/guard"; mkdir -p "$g/projects/x/product/tests" && (
  cd "$g" && git init -q && pp=projects/x/product
  echo '{"scripts":{"typecheck":"tsc","lint":"eslint .","test":"vitest run","build":"next build"}}' > $pp/package.json
  echo 'export default {}' > $pp/vitest.config.ts; echo 'it("a",()=>{})' > $pp/tests/a.test.ts; echo 'it("b",()=>{})' > $pp/tests/b.test.ts
  git add -A && git commit -qm base && git tag base
  echo 'x' > $pp/other.ts; git add -A && git commit -qm clean && git tag clean
  echo '{"scripts":{"typecheck":"tsc","lint":"eslint .","test":"echo ok","build":"next build"}}' > $pp/package.json
  echo 'export default {test:{exclude:["**"]}}' > $pp/vitest.config.ts; git rm -q $pp/tests/b.test.ts
  printf 'it.skip("a",()=>{})\n// eslint-disable-next-line\n' > $pp/tests/a.test.ts; git add -A && git commit -qm bad && git tag bad ) >/dev/null 2>&1
ok "guard flags nothing on a clean change" 'echo "# c" > "$T/pc.md" && $W guard "$g" base clean projects/x/product "$T/pc.md" && grep -q "Nothing flagged" "$T/pc.md"'
ok "guard flags weakened checks" 'echo "# c" > "$T/pb.md" && $W guard "$g" base bad projects/x/product "$T/pb.md" && grep -q "the \`test\` command" "$T/pb.md" && grep -q "settings file changed: projects/x/product/vitest.config.ts" "$T/pb.md" && grep -q "deleted (or moved): projects/x/product/tests/b.test.ts" "$T/pb.md" && grep -q "2 new line" "$T/pb.md" && [ "$(grep -c "^- Guard:" "$T/pb.md")" = 4 ]'

# The forced mistakes check (the owner's rule, 18 December 2026): every item at the top and the end of an app task's
# prompt, and a gate on MISTAKES-CHECK.md before the tester.
printf '# Mistakes\n\nIntro line.\n\n## Often\n1. **One.** first\n   continued\n2. Two.\n\n## Added by reviews\n- Three.\n' > projects/demo/MISTAKES-TO-AVOID.md
ok "mistakes: every item gets an id" '[ "$(node scripts/mistakes-gate.mjs list projects/demo/MISTAKES-TO-AVOID.md | grep -c "^[MR][0-9]*\. ")" = 3 ] && node scripts/mistakes-gate.mjs list projects/demo/MISTAKES-TO-AVOID.md | grep -qxF "M1. **One.** first continued"'
task 12-l MODE-PLAIN; $W work demo 12-l >/dev/null 2>&1
ok "mistakes: the list is at the top and at the end of the prompt" 'pr=projects/demo/tasks/12-l/round-1/PROMPT.md; head -n 1 $pr | grep -q "^# MISTAKES EARLIER TASKS MADE" && [ "$(grep -c "^M2\. Two\.$" $pr)" = 2 ] && tail -n 25 $pr | grep -q "^R1\. Three\.$" && tail -n 25 $pr | grep -q "MISTAKES-CHECK.md: REQUIRED"'
gd="$T/.wt/gate"; mkdir -p "$gd/p/src"; touch "$gd/p/src/a.ts"; node scripts/mistakes-gate.mjs list projects/demo/MISTAKES-TO-AVOID.md > "$gd/list.md"
printf '| Item | Status | Proof or reason |\n|---|---|---|\n| M1 | avoided | The form helper in src/a.ts scopes every locator to its own form |\n| M2 | n/a | This task writes no data to the database at all |\n| R1 | avoided | wf-check run 2 passed the typecheck and every unit test |\n' > "$gd/good.md"
gate() { node scripts/mistakes-gate.mjs check "$gd/list.md" "$gd/$1" "$gd/p"; }
ok "gate: a full, specific check passes" 'gate good.md'
no "gate: a missing MISTAKES-CHECK.md fails" 'gate none.md'
sed '/^| R1 /d' "$gd/good.md" > "$gd/skip.md"; no "gate: a skipped item fails" 'gate skip.md'
sed 's/^| M2 | n\/a | .*/| M2 | n\/a | not relevant |/' "$gd/good.md" > "$gd/vague.md"; no "gate: a vague reason fails" 'gate vague.md'
sed 's#src/a\.ts#src/missing.ts#' "$gd/good.md" > "$gd/fake.md"; no "gate: proof naming a file that does not exist fails" 'gate fake.md'
sed 's/| .* |$/| The same words copied into every single row here |/; 1,2s/.*//' "$gd/good.md" | sed 's/^| \([MR][0-9]\) | [a-z/]* |/| \1 | n\/a |/' > "$gd/copy.md"; no "gate: one answer copied to every item fails" 'gate copy.md'
# The gate in the GitHub worker job itself, with a stub worker: the list comes from the start commit, a failure stops
# the round before the tester (FINISHED=false, GATE.md), and after 2 gate restarts the round goes on with GATE.md.
gw="$T/.wt/gatejob"; mkdir -p "$gw/tools/scripts/workers"; cp scripts/mistakes-gate.mjs "$gw/tools/scripts/"
mkdir -p "$gw/bin"; printf '#!/bin/bash\nexit 0\n' > "$gw/bin/opencode"; chmod +x "$gw/bin/opencode"
printf '#!/bin/bash\necho report > .handoff/REPORT.md; echo log > .handoff/LOGBOOK.md; cp "$GATE_SRC" .handoff/MISTAKES-CHECK.md; echo "M9. Edited." > .handoff/MISTAKES-LIST.md\n' > "$gw/tools/scripts/workers/opencode.sh"
gatejob() { rm -rf "$gw/wt" "$gw/out"; mkdir -p "$gw/wt/projects/demo/product/src"; touch "$gw/wt/projects/demo/product/src/a.ts"
  ( cd "$gw/wt" && git init -q && git add -A && git -c user.name=t -c user.email=t@t commit -qm base && mkdir .handoff &&
    cp "$gd/list.md" .handoff/MISTAKES-LIST.md && echo "# prompt" > .handoff/PROMPT.md &&
    printf 'P=demo\nT=12-l\nROUND=1\nPRODUCT=projects/demo/product\nMODEL=x/y\nVARIANT=\nTIMEOUT=60\nCHECKS=no\n%b' "$2" > .handoff/job.env &&
    git add -A && git -c user.name=t -c user.email=t@t commit -qm start ) >/dev/null 2>&1
  sed 's#src/a\.ts#projects/demo/product/src/a.ts#' "$gd/$1" > "$gw/check.md"
  PATH="$gw/bin:$PATH" OPENCODE_API_KEY=test GATE_SRC="$gw/check.md" bash scripts/github-round.sh worker "$gw/tools" "$gw/wt" "$gw/out" > "$gw/log" 2>&1; }
ok "gate job: a good check passes on to the tester" 'gatejob good.md ""; grep -qx true "$gw/out/FINISHED" && [ ! -f "$gw/out/GATE.md" ] && grep -q "Mistakes gate: passed" "$gw/out/RUN.log"'
ok "gate job: a vague check stops the round before the tester" 'gatejob vague.md ""; grep -qx false "$gw/out/FINISHED" && grep -q "^- M2" "$gw/out/GATE.md"'
ok "gate job: after 2 gate restarts the round goes on with GATE.md" 'gatejob vague.md "GATE_RESTARTS=2\n"; grep -qx true "$gw/out/FINISHED" && grep -q "after 2 gate restarts" "$gw/out/GATE.md"'
# A round whose MISTAKES-CHECK.md failed the gate restarts the worker with the problems, keeping its hand-off files.
echo false > "$lp/in/worker/FINISHED"; printf '# Mistakes gate: FAILED\n\n- M2: missing. Every item needs its own row.\n' > "$lp/in/worker/GATE.md"
echo "| M1 | avoided | x |" > "$lp/in/worker/MISTAKES-CHECK.md"; echo r > "$lp/in/worker/REPORT.md"; echo l > "$lp/in/worker/LOGBOOK.md"
( cd "$lp/wt" && mkdir -p .handoff && echo "M1. One." > .handoff/MISTAKES-LIST.md )
ok "gate: a failed gate restarts the worker with its problems" '[ "$(loopnext 1 "ESCALATE_AFTER=2\nRESTARTS=3\n")" = continued ] && b=cloud/demo/09-i/r1-a1/start && git --git-dir="$lp/o.git" show $b:.handoff/PROMPT.md | grep -q "DID NOT PASS THE GATE" && git --git-dir="$lp/o.git" show $b:.handoff/PROMPT.md | grep -q "^- M2: missing" && for f in MISTAKES-CHECK.md MISTAKES-LIST.md REPORT.md LOGBOOK.md; do git --git-dir="$lp/o.git" cat-file -e $b:.handoff/$f || exit 1; done'
ok "gate: gate restarts have their own count" 'git --git-dir="$lp/o.git" show cloud/demo/09-i/r1-a1/start:.handoff/job.env | grep -qx GATE_RESTARTS=1 && git --git-dir="$lp/o.git" show cloud/demo/09-i/r1-a1/start:.handoff/job.env | grep -qx RESTARTS=3'
ok "gate: after 2 gate restarts the loop stops restarting for the gate" '[ "$(loopnext 1 "ESCALATE_AFTER=2
GATE_RESTARTS=2
")" = final ]'
rm -f "$lp/in/worker/GATE.md"; echo true > "$lp/in/worker/FINISHED"
# The habit checks (the owner's rule, 18 December 2026): only what is new counts.
hb="$T/.wt/habits"; mkdir -p "$hb/p/src" "$hb/p/tests/e2e"
{ for i in $(seq 1 401); do echo "export const a$i = $i;"; done; } > "$hb/p/src/big.ts"
printf 'try { f(); } catch {\n  // ignore\n}\ntry { g(); } catch (e) {\n  // wf-ok: storage is missing in private browsing\n}\ntry { h(); } catch (e) { console.error(e); }\n' > "$hb/p/src/c.ts"
printf 'await page.reload();\nawait page.getByRole("button").click();\n' > "$hb/p/tests/e2e/a.spec.ts"
habits() { node scripts/habit-checks.mjs check "$hb/p" > "$hb/out" 2>&1; }
no "habits: new large file, empty catch and reload fail" 'habits'
ok "habits: each problem is named, a wf-ok catch is not" 'habits; [ "$(grep -c "^habit: " "$hb/out")" = 3 ] && grep -q "src/big.ts:1: 401 lines" "$hb/out" && grep -q "src/c.ts:1: a catch block with only a comment" "$hb/out" && grep -q "tests/e2e/a.spec.ts:1: a page reload" "$hb/out"'
printf 'size | src/big.ts | 395\ncatch | src/c.ts | 1\nwait | tests/e2e/a.spec.ts | 1\n' > "$hb/HABITS-BASELINE.txt"
ok "habits: what the product already had does not count" 'habits'
{ for i in $(seq 1 30); do echo "export const b$i = $i;"; done; } >> "$hb/p/src/big.ts"
ok "habits: a listed large file that grows by 21 to 100 lines gets a note" 'habits; grep -q "^note: src/big.ts" "$hb/out"'
{ for i in $(seq 1 80); do echo "export const c$i = $i;"; done; } >> "$hb/p/src/big.ts"
no "habits: a listed large file may not grow by more than 100 lines" 'habits'
# Safety links (content/safety/) are always fetched; the scheduled safety-links check fails on a dead one.
sl="$T/.wt/safety"; mkdir -p "$sl/none" "$sl/p/content/safety"
no "habits: safety-links fails when no safety link is found" 'node scripts/habit-checks.mjs safety-links "$sl/none"'
printf '{"url": "https://emergency-source.invalid/page"}\n' > "$sl/p/content/safety/e.json"
no "habits: safety-links fails on a safety link that does not open" 'node scripts/habit-checks.mjs safety-links "$sl/p" > "$sl/out" 2>&1'
ok "habits: the dead safety link is named" 'grep -q "^habit: content/safety/e.json:1: https://emergency-source.invalid/page does not open" "$sl/out"'

# Lint warnings compared with main (the owner's rule, 20 December 2026): a stand-in ESLint that reads "WARN <rule> <text>"
# lines. Per file and rule; a fixed warning elsewhere does not hide a new one; only the new one is named.
lw="$T/.wt/lintwarn"; mkdir -p "$lw/main/src" "$lw/p/src/ignored" "$lw/p/node_modules/eslint"
echo '{"name":"eslint","version":"0.0.0","main":"index.mjs"}' > "$lw/p/node_modules/eslint/package.json"
cat > "$lw/p/node_modules/eslint/index.mjs" <<'M'
export class ESLint {
  constructor(o) { this.cwd = o.cwd; }
  async isPathIgnored(p) { return p.includes('/ignored/'); }
  async lintText(t, { filePath }) {
    const messages = [];
    t.split('\n').forEach((l, i) => { const m = l.match(/WARN (\S+) (.*)/); if (m) messages.push({ severity: 1, ruleId: m[1], message: m[2], line: i + 1 }); });
    return [{ filePath, messages }];
  }
}
M
echo '{}' > "$lw/p/package.json"; cp "$lw/p/package.json" "$lw/main/"
printf 'WARN r1 old one\n' > "$lw/main/src/a.ts"; printf 'WARN r2 fixed later\n' > "$lw/main/src/b.ts"; printf 'WARN r1 kept\n' > "$lw/main/src/same.ts"
printf 'WARN r1 old one\nconst x = 1;\n' > "$lw/p/src/a.ts"; printf 'ok\n' > "$lw/p/src/b.ts"; cp "$lw/main/src/same.ts" "$lw/p/src/"
printf 'WARN r9 not linted\n' > "$lw/p/src/ignored/i.ts"; printf 'WARN r3 note\n' > "$lw/p/src/readme.md"
lwrun() { node scripts/lint-warnings.mjs check "$lw/p" "$lw/main" > "$lw/out" 2>&1; }
ok "lint warnings: old, ignored, fixed and non-code warnings do not count" 'lwrun && grep -q "no new warnings" "$lw/out"'
printf 'WARN r1 old one\nWARN r1 brand new\n' > "$lw/p/src/a.ts"
no "lint warnings: a new warning of a rule the file already had fails, though another file fixed one" 'lwrun'
ok "lint warnings: only the new warning is named, with its file, line and rule" 'lwrun; [ "$(grep -c "^lint-warning: " "$lw/out")" = 1 ] && grep -q "^lint-warning: src/a.ts:2: brand new (r1)$" "$lw/out"'
printf 'ok\n' > "$lw/p/src/a.ts"; printf 'WARN r4 in a new file\n' > "$lw/p/src/new.ts"
no "lint warnings: a warning in a new file fails" 'lwrun'
rm "$lw/p/src/new.ts"; mv "$lw/p/node_modules" "$lw/nm"
ok "lint warnings: no ESLint installed is a note, not a pass (exit 2)" 'lwrun; [ $? = 2 ] && grep -q "^note: ESLint is not installed" "$lw/out"'
mv "$lw/nm" "$lw/p/node_modules"

# Repeated mistakes compared with main (the owner's rule, 22 December 2026). Needs TypeScript and the message parser, so
# the real scan runs when a product here has its libraries; the wiring is tested with a stand-in either way.
rp="$T/.wt/repeats"; mkdir -p "$rp/main/src/modules/x" "$rp/main/messages/ar"
echo '{}' > "$rp/main/package.json"; printf 'export const OLD = /[\\u200b-\\u200f]/g;\n' > "$rp/main/src/modules/x/old.ts"
cp -r "$rp/main" "$rp/p"
reps() { node scripts/repeat-checks.mjs check "$rp/p" "$rp/main" > "$rp/out" 2>&1; }
ok "repeats: no libraries is a note, not a pass (exit 2)" 'reps; [ $? = 2 ] && grep -q "^note: " "$rp/out"'
lib="${WF_SELFTEST_MODULES:-$SRC/projects/sanad/product/node_modules}"
if [ -d "$lib/typescript" ] && [ -d "$lib/@formatjs/icu-messageformat-parser" ]; then
  ln -s "$lib" "$rp/p/node_modules"
  ok "repeats: what main already has does not count" 'reps && grep -q "^repeated mistakes: 0 found" "$rp/out"'
  mv "$rp/p/src/modules/x/old.ts" "$rp/p/src/modules/x/moved.ts"
  ok "repeats: old code moved to another file does not count" 'reps'
  cat > "$rp/p/src/modules/x/bad.tsx" <<'M'
export const STRIP = /[\u200b-\u200f\ufeff]/g;
export const WORD = /\b(?:foo|ري)\b/;
export const q = sql`plainto_tsquery('simple', ${x})`;
export const n = new Intl.NumberFormat('ar-JO');
export const V = () => <p title="Close it">{t('a')} Hello there</p>;
M
  printf '{\n  "c": "{n, plural, one {# جزء} other {# جزء}}",\n  "d": "٢٥ نيوتن"\n}\n' > "$rp/p/messages/ar/x.json"
  no "repeats: new ones fail" 'reps'
  ok "repeats: every kind is named with its file and line" 'reps; for x in "bad.tsx:1:.*hidden-marks" "bad.tsx:2:.*arabic-boundary" "bad.tsx:3:.*arabic-search" "bad.tsx:4:.*digits" "bad.tsx:5:.*Close it.*screen-text" "bad.tsx:5:.*Hello there.*screen-text" "x.json:2:.*plural" "x.json:3:.*digits"; do grep -q "^repeat: .*$x" "$rp/out" || echo "$x" >> "$rp/missing"; done; [ ! -s "$rp/missing" ] && [ "$(grep -c "^repeat: " "$rp/out")" = 8 ]'
  cat > "$rp/p/src/modules/x/bad.tsx" <<'M'
export const STRIP = /[\u00AD\u061C\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;
export const WORD = /\bfoo\b|(?<!\p{L})ري(?!\p{L})/u;
export const n = new Intl.NumberFormat('ar');
// wf-ok: the brand name is the same everywhere
export const V = () => <p title={t('b')}>Sanad</p>;
M
  printf '{\n  "c": "{n, plural, one {جزء} two {جزءان} few {# أجزاء} many {# جزءًا} other {# جزء}}"\n}\n' > "$rp/p/messages/ar/x.json"
  ok "repeats: the right way of writing each one passes" 'reps'
  if [ -d "$lib/vitest" ]; then
    echo 'export default { test: { include: [] } };' > "$rp/p/vitest.config.ts"
    printf 'const BAD = ["rubbish", "scoundrel", "حقير"];\nexport function findBad(text: string): string[] {\n  return BAD.filter((w) => text.replace(/[\\u0640\\u064e]/g, "").includes(w));\n}\n' > "$rp/p/src/modules/x/filter.ts"
    ok "repeats: a new word filter that a hidden character gets past is found by running it" 'reps; [ $? = 1 ] && grep -q "^repeat: src/modules/x/filter.ts:2: findBad() finds .*(U+2060 word joiner).*\[text-filter\]" "$rp/out" && ! grep -q tatweel "$rp/out"'
    sed -i 's/\\u0640/\\u00AD\\u061C\\u200B-\\u200F\\u202A-\\u202E\\u2060-\\u2064\\u2066-\\u2069\\uFEFF\\u0640/' "$rp/p/src/modules/x/filter.ts"
    ok "repeats: the filter passes once it strips them, and nothing is left in the product" 'reps && grep -q "1 of them look for words" "$rp/out" && [ -z "$(find "$rp/p" -maxdepth 1 -name "wf-repeat*")" ]'
  fi
else echo "  (the scan itself was not tested: the product's libraries are not installed here)"; fi

# The checks run: the full suite with every browser test.
qc="$T/.wt/qc"; mkdir -p "$qc/projects/demo/product/node_modules" "$qc/bin"; qp="$qc/projects/demo/product"
printf 'echo "$*" >> "$(dirname "$0")/ran.log"\n' > "$qp/log.sh"; echo 'export default {}' > "$qp/playwright.config.ts"
echo '{"scripts":{"typecheck":"sh log.sh typecheck","lint":"sh log.sh lint","test":"sh log.sh test","build":"sh log.sh build","e2e":"sh log.sh e2e"}}' > "$qp/package.json"
printf '#!/bin/sh\necho "npx $*" >> ran.log\n' > "$qc/bin/npx"; chmod +x "$qc/bin/npx"
qrun() { rm -f "$qp/ran.log"; rm -rf "$qc/out"; PATH="$qc/bin:$PATH" WF_SKIP_INSTALL=1 WF_E2E=1 "$@" bash scripts/wf.sh ci-checks "$qp" "$qc/out" 1 >/dev/null 2>&1; }
ok "checks: the full checks run every browser test" 'qrun env; [ "$(cat "$qp/ran.log")" = "typecheck
lint
test
build
npx playwright test -c .wf-e2e.config.ts" ] && ! grep -q "^QUICK CHECK" "$qc/out/PRECHECK.md"'
ok "checks: with no copy of main, lint warnings are reported as not compared" 'grep -qx -- "- lint warnings compared with main: not compared (main'"'"'s product could not be read here)" "$qc/out/PRECHECK.md"'
mkdir -p "$qc/main" "$qp/node_modules/eslint" && cp -r "$lw/p/node_modules/eslint/." "$qp/node_modules/eslint/" && cp "$qp/package.json" "$qc/main/" && printf 'WARN r5 new in this change\n' > "$qp/w.ts"
ok "checks: a new lint warning fails the checks, is listed and is in the failure list" 'qrun env WF_MAIN_PRODUCT="$qc/main"; grep -q "^- lint warnings compared with main: FAILED" "$qc/out/PRECHECK.md" && grep -q "^  - w.ts:1: new in this change (r5)" "$qc/out/PRECHECK.md" && grep -q "^F[0-9]*\. lint warning (new compared with main): w.ts:1:" "$qc/out/PRECHECK.md" && grep -q "^RESULT: FAILED" "$qc/out/PRECHECK.md"'
rm -f "$qp/w.ts"; rm -rf "$qp/node_modules/eslint"
ok "checks: repeated mistakes are compared from task 27 on, not for task 26" 'qrun env WF_MAIN_PRODUCT="$qc/main" GITHUB_REF_NAME=cloud/sanad/26-moderation/r1/e2e; grep -q "^- repeated mistakes compared with main: not run" "$qc/out/PRECHECK.md" && qrun env WF_MAIN_PRODUCT="$qc/main" GITHUB_REF_NAME=cloud/sanad/27-studio-plans/r1-a1/start; grep -q "^- repeated mistakes compared with main: not compared (the repeated-mistake checks need" "$qc/out/PRECHECK.md"'
ok "checks: the GitHub checks and wf-check pass main's product for the lint warnings" 'grep -q "WF_MAIN_PRODUCT=" .github/workflows/opencode-round.yml && grep -q "WF_MAIN_PRODUCT=" .github/workflows/agent-pr.yml && grep -q "WF_MAIN_PRODUCT=" scripts/worker-checks.sh && grep -q "lint-warnings.mjs" scripts/agent-quick-check.sh'
ok "checks: the workflow always runs the full checks (the fresh pass and its quick check are gone)" 'w=.github/workflows/opencode-round.yml; ! grep -qiE "quick|checks-kind" $w && grep -q "name: Run the product'"'"'s checks" $w && ! grep -q "WF_QUICK_AFTER_FRESH" scripts/wf.sh'
ok "cost log: older rounds still show which checks ran" 'python3 -c "import sys; sys.path.insert(0, \"scripts\"); import costs as c; q=\"Quick checks (the fresh pass added only tests)\"; f=\"Run the product'"'"'s checks\"; assert c.checks_variant([{\"name\": q, \"conclusion\": \"success\"}, {\"name\": f, \"conclusion\": \"skipped\"}]) == \"quick\"; assert c.checks_variant([{\"name\": q, \"conclusion\": \"failure\"}, {\"name\": f, \"conclusion\": \"success\"}]) == \"quick, then full\"; assert c.checks_variant([{\"name\": q, \"conclusion\": \"skipped\"}, {\"name\": f, \"conclusion\": \"success\"}]) == \"full\"; assert c.checks_variant([]) == \"full\"" && grep -q "name: Run the product'"'"'s checks" .github/workflows/opencode-round.yml'

# A review that fixed its own findings with a larger fix: the fix becomes a BY-REVIEWER round (Opus fix 1) for a lean
# re-review, and its cost stays on the review's row (the owner's rule of 20 December 2026).
task 12-l MODE-PLAIN; $W work demo 12-l >/dev/null 2>&1
wt=.wt/demo-12-l; echo new > $wt/projects/demo/product/new-file.txt; git -C $wt add -A
git -C $wt commit -qm "reviewer fix
- npm run check: passed
Run usage: model=x tokens_in=1 tokens_out=1"; fx="$(git -C $wt rev-parse HEAD)"; git -C $wt reset -q --hard HEAD^
git update-ref refs/reviewer-fixes/demo/12-l "$fx"
printf 'Reviewer fix commit: %s\n\nRun usage: model=claude-opus-5-5 tokens_in=9 tokens_out=9 minutes=3\n\nVERDICT: APPROVED\n' "$fx" > projects/demo/tasks/12-l/round-1/REVIEW.md
ok "own larger fix: becomes round 2 by the reviewer, waiting for a review" '$W verdict demo 12-l; grep -q "STATUS=\"review\"" projects/demo/tasks/12-l/state && grep -q "^ROUND=2" projects/demo/tasks/12-l/state && test -f projects/demo/tasks/12-l/round-2/BY-REVIEWER'
ok "own larger fix: logged as the review's own fix, with its commit message for the lean re-review" 'r=projects/demo/tasks/12-l/round-2; grep -q "the review'"'"'s own fix" $r/RUN.log && ! grep -q "^Run usage" $r/RUN.log && grep -q "^## Fix commit message" $r/REPORT.md && grep -q "npm run check: passed" $r/REPORT.md'
git init -q --bare "$T/.wt/remote2.git" && git remote add origin "$T/.wt/remote2.git"   # send uploads; main's remote is gone by now
ok "own larger fix: the next review is a lean re-review of the fix" 'out="$(bash scripts/cloud-review.sh send demo 12-l)"; grep -q "LEAN RE-REVIEW" <<< "$out" && grep -q "git diff $(git rev-parse --short "$fx^") HEAD" <<< "$out" && ! grep -q "REVIEWER FIXES ITS OWN" <<< "$out" && ! grep -q "READ LEAN" <<< "$out"'
git remote remove origin
ok "own larger fix: the cost log shows it with no tokens of its own" 'python3 scripts/costs.py projects/demo >/dev/null && grep "^12-l,2," projects/demo/COSTS.csv | grep -q "Opus reviewer'"'"'s own fix"'

# The tester's fix step (the owner's rule, 20 December 2026): a stub tester bends its locked tests, a check setting
# and a worker test, fixes the code and adds a test. The guard puts back what it may not change and lists the rest.
tg="$T/.wt/tfix"; tp=projects/demo/product; ts=$tp/tests/unit/senior/14-n; mkdir -p "$tg/tools/scripts/workers" "$tg/tools/templates" "$tg/bin" "$tg/win" "$tg/rt"
cp templates/TESTER-CODEFIX-RULES.md "$tg/tools/templates/"; printf '#!/bin/bash\nexit 0\n' > "$tg/bin/opencode"; chmod +x "$tg/bin/opencode"
cat > "$tg/tools/scripts/workers/opencode.sh" <<'M'
S=projects/demo/product/tests/unit/senior/14-n
echo 'it("loosened", () => {})' >> $S/a.test.ts; rm $S/b.test.ts; echo 'it("new", () => { expect(1).toBe(1) })' > $S/fix-1.test.ts
echo fixed >> projects/demo/product/src/a.ts; sed -i '/expect(2)/d' projects/demo/product/tests/unit/w.test.ts
echo '// exclude senior' >> projects/demo/product/vitest.config.ts; echo x > outside.txt
echo "# Senior tester fix" > .handoff/FINDINGS.md
M
( mkdir -p "$tg/wt" && cd "$tg/wt" && git init -q && mkdir -p $tp/src $tp/tests/unit $ts && echo a > $tp/src/a.ts && echo 'export default {}' > $tp/vitest.config.ts &&
  printf 'it("w", () => {\n  expect(1).toBe(1)\n  expect(2).toBe(2)\n})\n' > $tp/tests/unit/w.test.ts && git add -A && git commit -qm base &&
  echo 'it("a", () => { expect(f()).toBe(1) })' > $ts/a.test.ts && echo 'it("b", () => { expect(g()).toBe(2) })' > $ts/b.test.ts && git add -A && git commit -qm build &&
  git rev-parse HEAD > "$tg/win/WORK" && mkdir .handoff && echo "# worker prompt" > .handoff/PROMPT.md && echo "# THE BUILD FAILED ITS CHECKS: YOU FIX IT" > .handoff/FIX-NOTE.md &&
  echo "# findings on the build" > .handoff/LAST-FINDINGS.md && echo r > "$tg/win/REPORT.md" &&
  printf 'P=demo\nT=14-n\nROUND=1\nPRODUCT=projects/demo/product\nVARIANT=\nTIMEOUT=60\nTESTER=x/y\nTESTER_VARIANT=\nTESTER_DIR=tests/unit/senior\nTESTER_CHECKS=no\nTESTER_MODE=tests\nWORKER=done\nPHASE=testerfix\nATTEMPT=2\n' > .handoff/job.env &&
  git add -A && git commit -qm start ) >/dev/null 2>&1
build="$(cat "$tg/win/WORK")"
PATH="$tg/bin:$PATH" OPENCODE_API_KEY=test RUNNER_TEMP="$tg/rt" bash scripts/github-round.sh tester "$tg/tools" "$tg/wt" "$tg/win" "$tg/out" >/dev/null 2>&1
tres="$(cat "$tg/out/WORK" 2>/dev/null)"; tshow() { git -C "$tg/wt" show "$tres:$1"; }
ok "tester fix guard: its changed and deleted earlier tests are put back" '[ "$tres" != "$build" ] && [ "$(tshow $ts/a.test.ts)" = "$(git -C "$tg/wt" show $build:$ts/a.test.ts)" ] && [ "$(tshow $ts/b.test.ts)" = "$(git -C "$tg/wt" show $build:$ts/b.test.ts)" ]'
ok "tester fix guard: check settings put back, outside files thrown away" '[ "$(tshow $tp/vitest.config.ts)" = "export default {}" ] && ! git -C "$tg/wt" cat-file -e "$tres:outside.txt" 2>/dev/null'
ok "tester fix guard: the code fix, a new test and the worker-test change are kept" 'tshow $tp/src/a.ts | grep -qx fixed && tshow $ts/fix-1.test.ts | grep -q new && ! tshow $tp/tests/unit/w.test.ts | grep -q "expect(2)"'
ok "tester fix guard: TESTER-GUARD.md lists the locked ids, what was put back and the weakened worker test" 'g="$tg/out/TESTER-GUARD.md"; grep -q "^- \`$ts/a.test.ts\` $(git -C "$tg/wt" rev-parse $build:$ts/a.test.ts)$" $g && grep -qx -- "- $ts/b.test.ts" $g && grep -qx -- "- $tp/vitest.config.ts" $g && grep -qx -- "- outside.txt" $g && grep -q "^- $tp/tests/unit/w.test.ts: 1 assertion line(s) and 0 test(s) removed" $g && grep -qx -- "- $ts/fix-1.test.ts" $g && grep -qx -- "- $tp/src/a.ts" $g'
ok "tester fix: its prompt has the fix rules, the locked list and the hand-off note; its log names the fix step" 'p="$tg/out/TESTER-PROMPT.md"; grep -q "^# You are the senior tester, now fixing the work" $p && grep -q "LOCKED" $p && grep -qx -- "- $ts/b.test.ts" $p && grep -q "YOU FIX IT" $p && grep -q "^Senior tester (fixing): opencode" "$tg/out/TESTER.log" && [ -s "$tg/out/FINDINGS-BEFORE-FIX.md" ] && [ -s "$tg/out/FINDINGS.md" ]'
ok "tester fix: the cost log names the fix step" 'python3 -c "import sys; sys.path.insert(0, \"scripts\"); import costs as c; r=c.parse_log(\"Senior tester (fixing): opencode  Model: deepseek/deepseek-flash  Started on GitHub: 2026-12-20 10:00 UTC\nFinished on GitHub: 2026-12-20 10:40 UTC  Exit code: 0\nRESULT: PASSED\n\", \"14-n\", \"1\", \"x\"); assert r[0][\"role\"] == \"tester (fixing)\" and r[0][\"minutes\"] == \"40\", r; assert c.ATTEMPT_KIND[\"t\"] == \" (tester fix)\" and \"tester (fixing)\" in c.TESTER_ROLES"'
# A task with OLD-LOOP keeps the old loop (rounds started before the owner's rule of 20 December 2026: tasks 24 and 64).
task 13-m MODE-PLAIN; echo opencode-go/deepseek-v4.1-flash > projects/demo/tasks/13-m/SENIOR-TESTER; touch projects/demo/tasks/13-m/OLD-LOOP
$W work demo 13-m --worker opencode --model opencode-go/deepseek-v4.1-flash --github >/dev/null 2>&1
ok "OLD-LOOP: the task keeps 2 worker attempts and no tester fix" 'grep -qx ESCALATE_AFTER=2 .wt/demo-13-m/.handoff/job.env && ! grep -q "^TESTER_FIX=" .wt/demo-13-m/.handoff/job.env'

# The change-log check of the remote Gemini agent's pull requests (its own throwaway repository).
ok "change log: scripts/change-log-check.test.sh passes" 'bash scripts/change-log-check.test.sh > "$T/clc.out" 2>&1 || { cat "$T/clc.out" >&2; false; }'
# The agent's pictures lane (task 64 Part B): the converter, slot hashes like pictures.ts, the opener, the quick check.
# The Agent PR opener keeps watching a branch that is still being written (GitHub skips many timed runs).
ok "several builders on one task: scripts/split-build.test.sh passes" 'bash "$SRC/scripts/split-build.test.sh" > "$T/spl.out" 2>&1 || { grep -A5 "^FAIL" "$T/spl.out" >&2; false; }'
ok "agent PR opener: scripts/agent-pr-opener.test.sh passes" 'bash scripts/agent-pr-opener.test.sh > "$T/apo.out" 2>&1 || { cat "$T/apo.out" >&2; false; }'
ok "pictures lane: scripts/agent-pictures.test.sh passes" 'SANAD_PRODUCT_DIR="$SRC/projects/sanad/product" bash scripts/agent-pictures.test.sh > "$T/apt.out" 2>&1 || { cat "$T/apt.out" >&2; false; }'
no "pictures lane: no task may be named pictures-..." '$W task demo pictures-20261221-1'
ok "pictures lane: the change log and the lesson tester know the lane, the tester refuses it" 'grep -q "agent/pictures-\[0-9\]{8}" .github/workflows/agent-pr-log.yml && grep -q "not ref.startswith(\"agent/pictures-\")" .github/workflows/agent-lesson-tester.yml'
ok "pictures lane: the cost log has a row per agent run log with a Usage part" 'mkdir -p "$T/cl/agent-runs" "$T/cl/tasks" && printf "# r\n\n- Task: pictures\n- Lane: pictures\n- Model: g\n\n## Usage\n\n- started: 2026-12-21 06:02\n- ended: 2026-12-21T06:50Z\n- pictures made: 12\n- rejected by self-check: 2\n- quota: not visible (read Antigravity Settings > Models)\n\n## Files changed\n" > "$T/cl/agent-runs/2026-12-21-pictures-1.md" && printf "# r\n\n## Report\n" > "$T/cl/agent-runs/old.md" && python3 scripts/costs.py "$T/cl" >/dev/null && [ "$(grep -c "Google AI plan (Antigravity)" "$T/cl/COSTS.csv")" = 1 ] && grep -q "^pictures,,2026-12-21-pictures-1,Gemini agent (pictures),g,2026-12-21 06:02 UTC,48,.*pictures made 12; rejected by self-check 2; quota not visible" "$T/cl/COSTS.csv"'
ok "pictures lane: a run log's pipes and control characters stay inside their cells of the cost log" 'mkdir -p "$T/cl2/agent-runs" "$T/cl2/tasks" && printf "# r\n\n- Task: pi|pes\n- Lane: pic|tures\n- Model: g | \001x\n\n## Usage\n\n- started: 2026-12-21 06:02\n- ended: 2026-12-21 06:10\n- pictures made: 3|9\n\n## Files changed\n" > "$T/cl2/agent-runs/2026-12-21-pictures-2.md" && python3 scripts/costs.py "$T/cl2" >/dev/null && [ "$(grep "Gemini agent" "$T/cl2/COSTS.md" | tr -cd "|" | wc -c)" = 16 ] && grep -q "^pi pes,,2026-12-21-pictures-2,Gemini agent (pic tures)," "$T/cl2/COSTS.csv"'
# The DeepSeek lesson tester on the agent's lesson pull requests: fork code never runs where the key is.
ok "agent lesson tester: its OpenCode settings deny by default, with no formatters or language servers" 'c=scripts/workers/opencode-agent-tester.json; grep -q "\"formatter\": false" $c && grep -q "\"lsp\": false" $c && grep -q "^    \"\*\": \"deny\"" $c && grep -q "\"external_directory\": \"deny\"" $c && ! grep -q "\"bash\": \"allow\"" $c'
ok "agent lesson tester: scripts/agent-lesson-tester.test.sh passes" 'bash scripts/agent-lesson-tester.test.sh > "$T/alt.out" 2>&1 || { cat "$T/alt.out" >&2; false; }'
ok "agent lesson tester: never checks out or runs the pull request's code" 'w=.github/workflows/agent-lesson-tester.yml; grep -q "workflow_dispatch:" $w && ! grep -qE "head\.(sha|ref) }}|github\.head_ref|npm (ci|run)" $w && [ "$(grep -c "ref: main" $w)" = 3 ] && [ "$(grep -c "secrets\." $w)" = 3 ]'
ok "agent lesson tester: a commit tested with a verdict is not tested again, whatever OpenCode's exit code" 'grep -qF "exit=[0-9]* verdict=\\(PASS\\|FAIL\\)\$" .github/workflows/agent-lesson-tester.yml'
# Lean lesson reviews (owner, 21 December 2026): the review pack and the change list.
ok "lesson review: scripts/lesson-review.test.sh passes" 'bash scripts/lesson-review.test.sh > "$T/lrv.out" 2>&1 || { cat "$T/lrv.out" >&2; false; }'
# The stall alert (owner, 22 December 2026): speaks up once per stall, restarts a quiet opener, silent when healthy.
ok "stall watch: scripts/stall-watch.test.py passes" 'python3 scripts/stall-watch.test.py > "$T/sw.out" 2>&1 || { cat "$T/sw.out" >&2; false; }'
# One conversation per job, starting from a short handoff note (owner, 22 December 2026). Its own throwaway project,
# without the change log's GitHub: the lock is a commit here.
O="$W orchestrator hand"
$W new hand >/dev/null; $W task hand 01-x >/dev/null; $W task hand 02-y >/dev/null; git add -A; git commit -qm hand
no "one job: take without --job refused" '$O take --name S1'
ok "one job: take names the job and prints the steps" '$O take --name S1 --job 01-x > "$T/o1" && grep -q "one job: 01-x" "$T/o1" && grep -qx "JOB=01-x" projects/hand/ORCHESTRATOR.lock && grep -q "S1 since .*, for 01-x" projects/hand/STATUS.md'
no "one job: another session is refused while it is held" '$O take --name S2 --job 02-y'
no "one job: the same conversation cannot take a second job" '$O take --name S1 --job 02-y'
ok "one job: beat keeps the job and stays quiet while it runs" '$O beat --name S1 > "$T/o2" && grep -qx "JOB=01-x" projects/hand/ORCHESTRATOR.lock && ! grep -q "Hand over" "$T/o2"'
no "one job: no release without a handoff note" '$O release --name S1'
head -c 9000 /dev/zero | tr "\0" x > projects/hand/HANDOFF.md; git add -A; git commit -qm long
no "one job: no release with a handoff note that is too long" '$O release --name S1'
echo short > projects/hand/HANDOFF.md
no "one job: no release with an unsaved handoff note" '$O release --name S1'
GIT_COMMITTER_DATE="2020-01-01T00:00:00Z" git commit -qam old
no "one job: no release with a handoff note from before this session" '$O release --name S1'
echo current > projects/hand/HANDOFF.md; git commit -qam current
echo 'STATUS="approved"' > projects/hand/tasks/01-x/state; git add -A; git commit -qm approved
ok "one job: beat says to hand over once the job is approved" '$O beat --name S1 > "$T/o4"; grep -q "Hand over now" "$T/o4"'
ok "one job: release prints the next conversation's message" '$O release --name S1 --next 02-y > "$T/o3" && grep -q "Run 02-y" "$T/o3" && grep -q -- "--job 02-y" "$T/o3" && test ! -f projects/hand/ORCHESTRATOR.lock'
no "one job: an approved job cannot be taken again" '$O take --name S3 --job 01-x'
printf "NAME=Old\nSINCE=2026-01-01 00:00\nBEAT=%s\n" "$(date -u "+%Y-%m-%d %H:%M")" > projects/hand/ORCHESTRATOR.lock; rm projects/hand/HANDOFF.md; git add -A; git commit -qm oldlock
ok "one job: a lock from before the rule still beats and releases, with a note" '$O beat --name Old && ! grep -q JOB= projects/hand/ORCHESTRATOR.lock && $O release --name Old > "$T/o5"; grep -q "Note for the next" "$T/o5" && test ! -f projects/hand/ORCHESTRATOR.lock'
# Small reads (owner, 22 December 2026).
ok "small reads: take lists what to read, with sizes" 'grep -q "^## Now" "$T/o1" && grep -q "01-x/BRIEF.md ([0-9]* KB)" "$T/o1" && grep -q "Search, never read whole" "$T/o1"'
ok "small reads: CLAUDE.md, loaded at every step, stays under 8,000 bytes" 'test "$(wc -c < "$SRC/CLAUDE.md")" -le 8000'
Q="bash scripts/quiet.sh"; export QUIET_DIR="$T/quiet"
ok "quiet: a passing command shows its end and keeps the whole log" '$Q long seq 1 5000 > "$T/q1" && [ "$(wc -l < "$T/q1")" -le 12 ] && grep -qx 5000 "$T/q1" && [ "$(cat "$T"/quiet/long-*.log | wc -l)" = 5000 ]'
ok "quiet: a failing command shows its failures and keeps its exit code" '$Q bad bash -c "echo \"FAIL tests/a.test.ts > adds\"; seq 1 5000; exit 3" > "$T/q2"; [ $? = 3 ] && grep -q "FAIL tests/a.test.ts > adds" "$T/q2" && [ "$(wc -l < "$T/q2")" -le 40 ]'
no "quiet: a name without a command is refused" '$Q only'
unset QUIET_DIR
# The cost log, split by what the usage was for (owner, 22 December 2026).
M="$W cost hand meter"
ok "cost meter: the first reading logs all of it, the next only the difference" '$M "chat 1" 02-y "task start" 10 1000 200 50 1.50 "started" && $M "chat 1" 02-y review 10 4000 300 90 2.25 "reviewed" && grep -q "^02-y,0,,task start,claude-opus-5-6,.*,,1210,50,1000,,Claude plan,1.50," projects/hand/CLAUDE-RUNS.csv && grep -q "^02-y,0,,review,.*,,3100,40,3000,,Claude plan,0.75," projects/hand/CLAUDE-RUNS.csv'
ok "cost meter: a baseline logs nothing" '$M "chat 2" 02-y review 10 4000 300 90 2.25 "earlier" --baseline && [ "$(grep -c "" projects/hand/CLAUDE-RUNS.csv)" = 3 ] && $M "chat 2" 02-y fixes 10 4000 300 91 2.26 "one fix" && grep -q ",fixes,.*,0.01," projects/hand/CLAUDE-RUNS.csv'
no "cost meter: an unknown activity is refused" '$M "chat 1" 02-y chatting 10 9000 300 90 3 "x"'
no "cost meter: totals that went down are refused" '$M "chat 1" 02-y review 10 10 10 10 1 "x"'
ok "cost log: usage is split by activity" 'grep -q "^| Claude | task start | 1 | 0 | 1,210 | 1,000 | 50 | 1.50 | 66% |" projects/hand/COSTS.md && head -1 projects/hand/COSTS.csv | grep -q ",activity$"'
ok "one job: sanad's own handoff note is within its limit" 'test "$(wc -c < "$SRC/projects/sanad/HANDOFF.md")" -le "$(sed -n "s/^HANDOFF_MAX_BYTES=\"\([0-9]*\)\".*/\1/p" workflow.conf)"'
# The log of small updates made without asking (owner, 22 December 2026), in its own throwaway repository.
U="$T/updates"; mkdir -p "$U/projects/p/product"; git init -q -b main "$U"
upd() { python3 -I "$SRC/scripts/updates-log.py" projects/p o/r; }
uc() { git add -A; GIT_AUTHOR_NAME="$1" git commit -qm "$2"; }
( cd "$U" && echo 1 > projects/p/NOTE.md && uc sanad-bot "[p] note one

What: The first note was corrected.
Why: It was out of date.

Co-Authored-By: X <x@x>" && echo 2 > projects/p/product/a.ts && uc sanad-bot "[p] app code" && echo 3 > projects/p/STATUS.md && uc sanad-bot "[p] orchestrator: beat by S" && echo 4 > projects/p/COSTS.md && uc "Agent Workflow" "[p] round 1: started" && upd ) > "$T/u1" 2>&1
ok "updates log: a note is listed with what, why and link; app code and scripted commits are not" '[ "$(grep -c "^- " "$U/projects/p/UPDATES.md")" = 1 ] && grep -qE "\(Notes\): The first note was corrected\. \*\*Why:\*\* It was out of date\. \[See the change\]\(https://github.com/o/r/commit/[0-9a-f]{40}\)$" "$U/projects/p/UPDATES.md"'
( cd "$U" && sed -i "s/It was out of date/Corrected by hand/" projects/p/UPDATES.md && uc "Agent Workflow" "log" && echo x > projects/p/CLAUDE-RUNS.csv && uc sanad-bot "[p] cost log: one row" && upd && upd ) > "$T/u2" 2>&1
ok "updates log: newest first, nothing twice, earlier entries untouched" 'grep "^- " "$U/projects/p/UPDATES.md" | sed -n 1p | grep -q "(Cost log): Cost log: one row\." && grep -q "Corrected by hand" "$U/projects/p/UPDATES.md" && [ "$(grep -c "^- " "$U/projects/p/UPDATES.md")" = 2 ]'
ok "merge by script: approvals, forged approvals, clashes and the next task's start" 'bash "$SRC/scripts/merge-gate.test.sh" > "$T/mg.out" 2>&1 || { grep -A6 "^FAIL" "$T/mg.out" >&2; false; }'
# No personal email address reaches the public repository (22 December 2026).
em="$T/.wt/emails"; git init -q --bare "$em.git"; git clone -q "$em.git" "$em" 2>/dev/null
mkdir -p "$em/scripts" "$em/.githooks"; cp "$SRC/scripts/check-emails.sh" "$em/scripts/"; cp "$SRC/.githooks/pre-push" "$em/.githooks/"
emc() { git -C "$em" -c core.hooksPath=/dev/null commit -q --allow-empty -m "$1"; }
git -C "$em" config core.hooksPath .githooks
ok "emails: a push of noreply commits goes through" 'git -C "$em" add -A && emc "ok" && git -C "$em" push -q origin HEAD:refs/heads/main && git -C "$em" fetch -q'
( export GIT_AUTHOR_EMAIL=someone@example.com; emc "merge" )
ok "emails: a personal address is refused, on any branch, without printing it" '! git -C "$em" push origin HEAD:refs/heads/other > "$T/em.out" 2>&1 && grep -q "author address is not a noreply" "$T/em.out" && ! grep -q someone "$T/em.out" && ! git --git-dir="$em.git" rev-parse -q --verify refs/heads/other'
git -C "$em" reset -q --hard HEAD^; emc "$(printf "x\n\nCo-Authored-By: A <someone@example.com>")"
emc "a clean one on top"; git -C "$em" update-ref refs/remotes/origin/old HEAD^
no "emails: an old copy that still holds the address further back is refused too" 'git -C "$em" push -q origin HEAD:refs/heads/main'
git -C "$em" reset -q --hard HEAD^
no "emails: also in a Co-Authored-By line" 'git -C "$em" push -q origin HEAD:refs/heads/main'
# Every bash step of every workflow parses (a stray quote once stopped a step halfway on GitHub, 20 December 2026).
ok "workflows: every bash step has valid shell syntax" 'python3 -I scripts/check-workflow-scripts.py . > "$T/wfs.out" 2>&1 || { cat "$T/wfs.out" >&2; false; }'

echo; echo "$pass passed, $fail failed"; [ "$fail" -gt 0 ] && { cat projects/demo/STATUS.md; git log --oneline | head -40; git status --short; }
[ "$fail" -eq 0 ]
