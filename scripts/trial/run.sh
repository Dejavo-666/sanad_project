#!/usr/bin/env bash
# Model trial: gives each OpenCode Go model the same small task, then scores it.
# Usage: bash scripts/trial/run.sh glm-5.3 kimi-k3.1-pro ...
# Each model works in its own folder under .wt/trials/; nothing else is touched.
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; cd "$ROOT"
source workflow.conf
out="$ROOT/.wt/trials"; mkdir -p "$out"
results="$out/RESULTS.md"
[ -f "$results" ] || echo "| Model | Effort | Minutes | Exit | Hidden checks | Own tests | Rules | Tokens (in/out/reasoning/cache read) |" > "$results" \
  && { grep -q '^|---' "$results" || echo "|---|---|---|---|---|---|---|---|" >> "$results"; }

for m in "$@"; do
  d="$out/$m"; rm -rf "$d"; mkdir -p "$d/.handoff" "$d/product/lib"
  git init -q "$d"; echo '{ "type": "module" }' > "$d/product/package.json"
  git -C "$d" add -A; git -C "$d" -c user.name=trial -c user.email=trial@local commit -q -m start
  here="$d"; command -v cygpath >/dev/null && here="$(cygpath -m "$d")"
  { cat templates/WORKER-RULES.md
    echo; echo "Product folder (the only place you may change): product"; echo "Its full path: $here/product"
    echo; echo "Save the two hand-off files at exactly these full paths:"; echo "- $here/.handoff/REPORT.md"; echo "- $here/.handoff/LOGBOOK.md"
    echo; echo "---"; echo "# YOUR TASK"; echo; cat scripts/trial/BRIEF.md; } > "$d/.handoff/PROMPT.md"
  echo "== $m: working (started $(date '+%H:%M:%S'))"
  start=$(date +%s)
  ( cd "$d" && OPENCODE_MODEL="opencode-go/$m" OPENCODE_VARIANT="${OPENCODE_VARIANT:-high}" WORKER_TIMEOUT="20m" \
      WF_ROOT="$ROOT" WF_RUN="trial-$m" bash "$ROOT/scripts/workers/opencode.sh" ) > "$d/run.log" 2>&1 < /dev/null
  code=$?; mins=$(( ($(date +%s) - start + 30) / 60 ))
  tail -n 6 "$d/run.log"
  # Rules: only the two allowed files, plus both hand-off files.
  changed="$(git -C "$d" status --porcelain -uall | grep -v ' \.handoff/' | grep -v ' run\.log$' | awk '{print $2}' | sort | tr '\n' ' ')"
  rules="ok"
  [ "$changed" = "product/lib/text.js product/lib/text.test.js " ] || rules="files: ${changed:-none}"
  [ -f "$d/.handoff/REPORT.md" ] && [ -f "$d/.handoff/LOGBOOK.md" ] || rules="$rules; hand-off missing"
  own="-"; hidden="-"
  if [ -f "$d/product/lib/text.js" ]; then
    own="$(cd "$d/product" && timeout 120 node --test lib/text.test.js 2>&1 | grep -E '^# (pass|fail) ' | awk '{printf "%s %s ",$2,$3}')"
    cp scripts/trial/hidden.test.js "$d/product/lib/hidden.test.js"
    hidden="$(cd "$d/product" && timeout 120 node --test lib/hidden.test.js 2>&1 | tee "$d/hidden.log" | grep -E '^# (pass|fail) ' | awk '{printf "%s %s ",$2,$3}')"
  fi
  log="$(ls -t .wt/logs/trial-$m-*.steps.jsonl 2>/dev/null | head -1)"
  tok="$(node -e '
    const fs=require("fs");let i=0,o=0,r=0,c=0;
    for(const l of fs.readFileSync(process.argv[1],"utf8").split("\n")){
      const m=l.match(/"tokens":(\{[^}]*\{[^}]*\}[^}]*\}|\{[^}]*\})/);if(!m)continue;
      try{const t=JSON.parse(m[1]);i+=t.input||0;o+=t.output||0;r+=t.reasoning||0;c+=(t.cache&&t.cache.read)||0}catch(e){}}
    console.log(`${i}/${o}/${r}/${c}`)' "$log" 2>/dev/null || echo "-")"
  echo "| $m | ${OPENCODE_VARIANT:-high} | $mins | $code | ${hidden:--} | ${own:--} | $rules | $tok |" | tee -a "$results"
done
echo; echo "Results: .wt/trials/RESULTS.md"
