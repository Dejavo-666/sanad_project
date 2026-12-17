# Trial task: text helpers

Write `product/lib/text.js`, a plain JavaScript ES module with no dependencies, that exports exactly three functions. Also write `product/lib/text.test.js` with your own tests using Node's built-in `node:test` and `node:assert/strict`. `product/package.json` already exists with `"type": "module"`; do not change it. Change nothing else.

## 1. `normalizeArabic(s)`
- If `s` is not a string, throw `TypeError`.
- Remove Arabic diacritics U+064B to U+0652, the superscript alef U+0670, and tatweel U+0640.
- Replace أ إ آ ٱ (U+0623, U+0625, U+0622, U+0671) with ا (U+0627).
- Replace ى (U+0649) with ي (U+064A). Replace ة (U+0629) with ه (U+0647).
- Turn Arabic-Indic digits ٠ to ٩ (U+0660 to U+0669) and Eastern digits ۰ to ۹ (U+06F0 to U+06F9) into 0 to 9.
- Collapse every run of whitespace into one normal space, then trim both ends.
- Change nothing else (Latin letters keep their case).

## 2. `slugify(s, maxLength = 60)`
- If `maxLength` is not an integer of at least 1, throw `RangeError`. If `s` is not a string, throw `TypeError`.
- Apply `normalizeArabic`, then lower-case Latin letters.
- Keep a-z, 0-9 and Arabic letters U+0621 to U+064A. Replace every run of any other characters with a single `-`.
- Remove `-` from both ends. Then cut to `maxLength` characters and remove any `-` left at the end.
- If the result is empty, return `"item"`.
- Examples: `slugify("Hello, World!")` is `"hello-world"`; `slugify("مَدْرَسَة الأمل ٢٠٢٦")` is `"مدرسه-الامل-2026"`; `slugify("!!!")` is `"item"`.

## 3. `paginate(items, page, pageSize)`
- `items` is an array; do not change it. `page` starts at 1.
- If `page` is not an integer of at least 1, throw `RangeError`. If `pageSize` is not an integer from 1 to 100, throw `RangeError`.
- Return `{ items, page, pageSize, total, totalPages }`, where `items` is a new array holding that page's items, `total` is the array length, and `totalPages` is `Math.max(1, Math.ceil(total / pageSize))`.
- A page after the last page is not an error: it returns an empty `items` array.

## Hand-off
Write the report and log book as the rules say. In the report, list the checks you could not run (for example `node --test product/lib`).
