#!/usr/bin/env bash
# Tests the Antigravity agent's pictures lane (task 64 Part B) outside the change-log check, which has its own test:
#   - scripts/agent-picture-convert.mjs makes files that pass the product's own picture file check;
#   - scripts/change-log-pictures.mjs finds the same slots and brief hashes as the product's pictures.ts;
#   - scripts/agent-pr-opener.py names pictures branches, their run logs and pull request titles;
#   - scripts/agent-quick-check.sh pictures refuses a branch that is not agent/pictures-<YYYYMMDD>-<n>.
# Pictures are made with sharp at test time (no picture files in git). Needs the product's libraries:
# SANAD_PRODUCT_DIR (default projects/sanad/product next to these scripts) with node_modules; without them the
# product-dependent tests are SKIPPED and the run fails (a quiet skip proves nothing). Uses no AI and no network.
set -uo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
PRODUCT="$(cd "${SANAD_PRODUCT_DIR:-$SRC/projects/sanad/product}" 2>/dev/null && pwd)"
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
pass=0; fail=0; skip=0
ok() { if eval "$2" > "$T/out" 2>&1; then pass=$((pass+1)); echo "ok    $1"; else fail=$((fail+1)); echo "FAIL  $1"; cat "$T/out"; fi; }
no() { ok "$1" "! { $2; }"; }
C="$SRC/scripts/agent-picture-convert.mjs"

if [ -n "$PRODUCT" ] && [ -d "$PRODUCT/node_modules/sharp" ] && [ -x "$PRODUCT/node_modules/.bin/tsx" ]; then
  export SANAD_PRODUCT_DIR="$PRODUCT"
  # Source pictures: a 1600 x 900 PNG with alpha and EXIF; a 600 x 1000 portrait, red on top and blue below; noise.
  cat > "$T/make.mjs" <<'M'
import { createRequire } from 'node:module';
const sharp = createRequire(`${process.env.SANAD_PRODUCT_DIR}/package.json`)('sharp');
const [kind, out] = process.argv.slice(2);
const make = (w, h, px) => { const b = Buffer.alloc(w * h * 4); for (let i = 0; i < w * h; i += 1) b.set(px(i % w, Math.floor(i / w)), i * 4); return sharp(b, { raw: { width: w, height: h, channels: 4 } }); };
if (kind === 'plain') await make(1600, 900, (x, y) => [x % 256, y % 256, 90, 180]).withMetadata({ exif: { IFD0: { Copyright: 'test' } } }).png().toFile(out);
if (kind === 'portrait') await make(600, 1000, (x, y) => (y < 500 ? [220, 20, 20, 255] : [20, 20, 220, 255])).png().toFile(out);
if (kind === 'noise') await make(1500, 1500, () => [Math.random() * 255, Math.random() * 255, Math.random() * 255, 255]).png().toFile(out);
M
  cat > "$T/inspect.mjs" <<'M'
import { createRequire } from 'node:module';
const sharp = createRequire(`${process.env.SANAD_PRODUCT_DIR}/package.json`)('sharp');
const f = process.argv[2];
const m = await sharp(f).metadata();
const { data } = await sharp(f).raw().toBuffer({ resolveWithObject: true });
const px = (x, y) => Array.from(data.subarray((y * 1024 + x) * 3, (y * 1024 + x) * 3 + 3));
console.log(JSON.stringify({ format: m.format, width: m.width, height: m.height, alpha: m.hasAlpha, meta: Boolean(m.exif || m.xmp || m.icc), top: px(512, 5), bottom: px(512, 762) }));
M
  cat > "$PRODUCT/.agent-pictures-test.ts" <<'M'
import fs from 'node:fs';
import path from 'node:path';
import { checkPictureFile, briefHash, lessonPictureSlots } from './src/modules/academy/pictures';
import { lessonContentSchema } from './src/modules/academy/types';
const [mode, arg, mjs] = process.argv.slice(2);
if (mode === 'file') checkPictureFile(fs.readFileSync(arg!)).then((p) => { console.log(p.join('; ')); process.exitCode = p.length ? 1 : 0; });
if (mode === 'slots') import(mjs!).then((js) => {
  let n = 0; const bad: string[] = [];
  for (const field of fs.readdirSync(arg!)) for (const f of fs.readdirSync(path.join(arg!, field)).filter((x) => x.endsWith('.en.json'))) {
    const raw = JSON.parse(fs.readFileSync(path.join(arg!, field, f), 'utf8'));
    const ts = lessonPictureSlots(lessonContentSchema.parse(raw)).map((s) => `${s.slot}=${briefHash(s.brief)}`);
    const mine = [...js.slotBriefs(raw)].map(([slot, brief]: [string, string]) => `${slot}=${js.briefHash(brief)}`);
    n += ts.length; if (ts.sort().join() !== mine.sort().join()) bad.push(`${field}/${f}`);
  }
  console.log(`${n} slots, ${bad.length} lessons differ ${bad.join(' ')}`); process.exitCode = n > 0 && !bad.length ? 0 : 1;
});
M
  trap 'rm -rf "$T"; rm -f "$PRODUCT/.agent-pictures-test.ts"' EXIT
  node "$T/make.mjs" plain "$T/plain.png" && node "$T/make.mjs" portrait "$T/portrait.png" && node "$T/make.mjs" noise "$T/noise.png"
  ok "convert: a 16:9 PNG with alpha and EXIF becomes a 1024 x 768 WebP at quality 75" 'node "$C" "$T/plain.png" "$T/plain.webp" | grep -q "1024 x 768, [0-9]* KB, WebP quality 75"'
  ok "convert: the file passes the product's own picture file check" '(cd "$PRODUCT" && npx tsx .agent-pictures-test.ts file "$T/plain.webp")'
  ok "convert: no alpha, no metadata, WebP" 'node "$T/inspect.mjs" "$T/plain.webp" | grep -q "\"format\":\"webp\",\"width\":1024,\"height\":768,\"alpha\":false,\"meta\":false"'
  ok "convert: a portrait is cropped from its middle (red above, blue below)" 'node "$C" "$T/portrait.png" "$T/portrait.webp" >/dev/null && node "$T/inspect.mjs" "$T/portrait.webp" | node -e "let s=\"\";process.stdin.on(\"data\",(d)=>(s+=d)).on(\"end\",()=>{const j=JSON.parse(s);process.exit(j.top[0]>150&&j.top[2]<90&&j.bottom[2]>150&&j.bottom[0]<90?0:1)})"'
  ok "convert: a picture too detailed for 220 KB even at quality 40 fails with a plain message" 'if node "$C" "$T/noise.png" "$T/noise.webp" > "$T/noise.txt" 2>&1; then false; else [ ! -e "$T/noise.webp" ] && grep -q "larger than 220 KB" "$T/noise.txt"; fi'
  ok "convert: a lesson's first picture makes its folder" 'node "$C" "$T/plain.png" "$T/new/l1/image-1.webp" >/dev/null && [ -s "$T/new/l1/image-1.webp" ]'
  no "convert: a missing source fails" 'node "$C" "$T/none.png" "$T/x.webp"'
  ok "convert: wrong use prints the usage and exits 2" 'node "$C" "$T/plain.png"; [ $? -eq 2 ]'
  ok "change log: the same slots and brief hashes as pictures.ts on every real lesson" '(cd "$PRODUCT" && npx tsx .agent-pictures-test.ts slots "$PRODUCT/content/academy/lessons" "$SRC/scripts/change-log-pictures.mjs")'
else
  skip=$((skip+9)); echo "SKIPPED 9 picture tests: the product's libraries are missing (${SANAD_PRODUCT_DIR:-$SRC/projects/sanad/product}/node_modules). Run npm ci there first."
fi

ok "opener: pictures branches, their run logs and titles" 'REPO=o/r python3 -I -c "
import importlib.util as u, sys
s = u.spec_from_file_location(\"o\", sys.argv[1]); o = u.module_from_spec(s); s.loader.exec_module(o)
i = o.branch_lane(\"agent/pictures-20261221-2\")
assert i[\"lane\"] == \"pictures\" and o.pr_title(i, 2) == \"[sanad/pictures] agent run 2 (pictures)\", i
assert i[\"log\"].fullmatch(\"2026-12-21-pictures-2.md\") and not i[\"log\"].fullmatch(\"2026-12-21-pictures-1.md\")
assert o.branch_lane(\"agent/31-lessons-auto\")[\"lane\"] == \"lessons\" and o.branch_lane(\"agent/25-app-content\")[\"task\"] == \"25-app\"
for bad in (\"agent/pictures-2026122-1\", \"agent/pictures-20261221-0\", \"agent/pictures-x\", \"main\"):
    assert o.branch_lane(bad) is None, bad
" "$SRC/scripts/agent-pr-opener.py"'
ok "opener: pictures pull requests get no lesson tester" 'grep -q "branch_lane(ref)\[\"lane\"\] != \"lessons\"" "$SRC/scripts/agent-pr-opener.py"'
q="$T/qc"; mkdir -p "$q/scripts"; cp "$SRC/scripts/agent-quick-check.sh" "$q/scripts/"
( cd "$q" && git init -q -b agent/31-lessons-auto . && git add -A && git -c user.name=t -c user.email=t@localhost commit -qm t )
ok "quick check: the pictures lane refuses another branch" 'bash "$q/scripts/agent-quick-check.sh" pictures > "$T/qc.txt"; [ $? -eq 2 ] && grep -q "not \"agent/31-lessons-auto\"" "$T/qc.txt"'

echo; echo "agent pictures: $pass passed, $fail failed, $skip skipped"
[ "$fail" -eq 0 ] && [ "$skip" -eq 0 ]
