#!/usr/bin/env bash
# Tests scripts/lesson-review.py (lean lesson reviews) in a throwaway git repository. No AI, no network.
set -uo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"; LR="python3 -I $SRC/scripts/lesson-review.py"
T="$(mktemp -d)"; O="$(mktemp)"; trap 'rm -rf "$T" "$O"' EXIT
cd "$T" && git init -q -b main . && git config user.name t && git config user.email t@localhost
A=projects/demo/product/content/academy; L=$A/lessons/x; mkdir -p "$L" projects/demo/tasks/31-lessons-x projects/demo/agent-tester
lesson() { # $1 file, $2 lang word, $3 answer of q2
  cat > "$1" <<EOF
{
  "minutes": 10,
  "intro": "Intro $2",
  "blocks": [
    {
      "type": "text",
      "heading": "Heading $2",
      "body": "Body $2 with uphill storage."
    }
  ],
  "keyPoints": ["Point one $2", "Point two $2"],
  "quiz": [
    {"id": "q1", "question": "Q1 $2?", "options": ["a", "bb", "ccc", "dddd"], "answer": 0, "explanation": "E"},
    {"id": "q2", "question": "Q2 $2?", "options": ["a", "bb", "ccc", "dddd"], "answer": $3, "explanation": "E"}
  ]
}
EOF
}
echo '{"x": 1}' > $A/practicals.json; git add -A && git commit -qm base
lesson $L/one.en.json English 1; lesson $L/one.ar.json Arabic 2
printf '{\n  "x": 2\n}\n' > $A/practicals.json
cat > projects/demo/agent-tester/pr-9-31-lessons-x.md <<'EOF'
# Lesson tester findings

## Files the tester read (changed in the pull request)

- a file list that the pack leaves out

## Problems found

1. "uphill" is unsafe.

## Suggested changes (drafts)

### S1: projects/demo/product/content/academy/lessons/x/one.en.json, text block body
Problem: P1
Old text:
```json
      "body": "Body English with uphill storage."
```
New text:
```json
      "body": "Body English with storage away from water."
```
Why: unsafe wording.

### S2: projects/demo/product/content/academy/lessons/x/one.ar.json, text block body
Problem: P1
Old text:
```json
      "body": "text that is not in the file"
```
New text:
```json
      "body": "x"
```
Why: stale draft.
EOF
git add -A && git commit -qm lessons
pass=0; fail=0
ok() { if eval "$2" >"$O" 2>&1; then pass=$((pass+1)); echo "ok    $1"; else fail=$((fail+1)); echo "FAIL  $1"; cat "$O"; fi; }
no() { ok "$1" "! { $2; }"; }
P="$(mktemp -d)/pack"; trap 'rm -rf "$T" "$O" "$(dirname "$P")"' EXIT
ok "pack writes parts and drafts" "$LR pack 31-lessons-x --base HEAD~1 --out $P && [ -f $P/part-01.md ] && [ -f $P/drafts.json ]"
ok "pack shows EN and AR side by side with paths" "grep -q '^- blocks/0/body: Body English' $P/part-01.md && grep -q '^  AR: Body Arabic' $P/part-01.md"
ok "pack marks the right answer and an EN/AR answer mismatch" "grep -q 'quiz/1/options/1 (RIGHT): bb' $P/part-01.md && grep -q 'AR answer 2, EN answer 1' $P/part-01.md"
ok "pack has the tester findings without the file list" "grep -q 'uphill. is unsafe' $P/part-01.md && ! grep -q 'a file list' $P/part-01.md"
ok "pack puts drafts under their lesson and flags a stale one" "grep -q 'DRAFT S1 (EN' $P/part-01.md && grep -q 'DRAFT S2 \[OLD TEXT FOUND 0 TIMES' $P/part-01.md"
ok "pack shows other changed academy files as a diff" "grep -q 'Other changed file: .*practicals.json' $P/part-01.md"
ok "pack stays outside the repository" "[ -z \"\$(git status --porcelain)\" ]"
echo '[{"draft": "S1"}, {"draft": "S2"}]' > "$P/bad.json"
no "a failing change writes nothing" "$LR apply $P/bad.json"
ok "...and the file is unchanged" "grep -q 'uphill storage' $L/one.en.json"
cat > "$P/changes.json" <<EOF
[{"draft": "S1"},
 {"file": "lessons/x/one.ar.json", "old_text": "Body Arabic with uphill storage.", "new_text": "Body Arabic fixed."},
 {"file": "lessons/x/one.ar.json", "path": "quiz/1/answer", "old": 2, "new": 1},
 {"file": "lessons/x/one.en.json", "path": "keyPoints/-", "insert": "Point three English"},
 {"file": "lessons/x/one.en.json", "path": "keyPoints/0", "delete": true, "old": "Point one English"},
 {"file": "$A/lessons/x/one.en.json", "path": "quiz/0/options/3", "old": "dddd", "new": "d"}]
EOF
ok "apply takes drafts, text, value, insert and delete changes" "$LR apply $P/changes.json"
ok "...the lesson files hold every change" "python3 -c \"
import json;e=json.load(open('$L/one.en.json'));a=json.load(open('$L/one.ar.json'))
assert 'away from water' in e['blocks'][0]['body'] and a['blocks'][0]['body']=='Body Arabic fixed.'
assert a['quiz'][1]['answer']==1 and e['keyPoints']==['Point two English','Point three English'] and e['quiz'][0]['options'][3]=='d'\""
ok "...and keep their formatting (only changed lines differ)" "[ \"\$(git diff --numstat -- $L/one.ar.json | cut -f1,2)\" = \"\$(printf '2\t2')\" ]"
echo '[{"file": "projects/demo/tasks/31-lessons-x/BRIEF.md", "old_text": "a", "new_text": "b"}]' > "$P/out.json"
no "apply refuses files outside the academy content" "$LR apply $P/out.json"
echo '[{"file": "lessons/x/one.en.json", "path": "quiz/1/answer", "old": 3, "new": 0}]' > "$P/old.json"
no "apply refuses a value whose old value does not match" "$LR apply $P/old.json"
echo '[{"draft": "S1-S2"}]' > "$P/range.json"
no "a draft range includes the stale draft and fails as a whole" "$LR apply $P/range.json --dry-run"
# The other forms the tester's models write (23 December 2026: none of set 39's 82 drafts were found): text right after
# the label, code blocks without a language, paths from content/, and a bare file name.
git checkout -q -- . && cat > projects/demo/agent-tester/pr-9-31-lessons-x.md <<'EOF'
## Suggested changes (drafts)

### S1: content/academy/lessons/x/one.en.json, text block body
Problem: P1
Old text: "with uphill storage."
New text: "with storage away from water."
Why: unsafe wording.

### S2: one.ar.json, text block body
Problem: P1
Old text: "body": "Body Arabic with uphill storage."
New text: "body": "Body Arabic, fixed."
Why: the JSON quotes stay.

### S3: `content/academy/lessons/x/one.en.json`, key points
Problem: P2
Old text:
```
"Point two English"
```
New text:
```
"Point 2 English"
```
Why: code block.

### S4: content/academy/practicals.json, x
Problem: P3
Old text: "x": 2
New text: "x": 3
Why: another file.
EOF
git add -A && git commit -qm forms
ok "pack finds drafts in every form, each matching its file once" "$LR pack 31-lessons-x --base HEAD~2 --out $P && python3 -c \"
import json;d=json.load(open('$P/drafts.json'));assert [x['id'] for x in d]==['S1','S2','S3','S4'];assert all(x['matches']==1 for x in d),d\" && grep -q 'DRAFT S1 (EN' $P/part-01.md && grep -q 'DRAFT S2 (AR' $P/part-01.md"
echo '[{"draft": "S1-S4"}]' > "$P/forms.json"
ok "...and apply takes them" "$LR apply $P/forms.json && grep -q 'with storage away from water' $L/one.en.json && grep -q 'Point 2 English' $L/one.en.json && grep -q '\"body\": \"Body Arabic, fixed.\"' $L/one.ar.json && grep -q '\"x\": 3' $A/practicals.json"
echo "lesson-review: $pass passed, $fail failed"; [ "$fail" = 0 ]
