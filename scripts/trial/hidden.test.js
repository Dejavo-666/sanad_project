// Hidden checks for the model trial. Copied in only after the worker has finished.
import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeArabic, slugify, paginate } from "./text.js";

test("normalize: diacritics, tatweel, alef forms", () => {
  assert.equal(normalizeArabic("مَدْرَسَةٌ"), "مدرسه");
  assert.equal(normalizeArabic("عـــلم"), "علم");
  assert.equal(normalizeArabic("أإآٱ"), "اااا");
  assert.equal(normalizeArabic("مصطفى"), "مصطفي");
  assert.equal(normalizeArabic("رحمٰن"), "رحمن");
});
test("normalize: digits, spaces, Latin untouched", () => {
  assert.equal(normalizeArabic("٠١٢٣٤٥٦٧٨٩ ۰۱۲۳۴۵۶۷۸۹"), "0123456789 0123456789");
  assert.equal(normalizeArabic("  a \t\n  B  "), "a B");
  assert.equal(normalizeArabic("Hello"), "Hello");
  assert.equal(normalizeArabic(""), "");
});
test("normalize: type error", () => {
  assert.throws(() => normalizeArabic(5), TypeError);
  assert.throws(() => normalizeArabic(null), TypeError);
});
test("slugify: examples", () => {
  assert.equal(slugify("Hello, World!"), "hello-world");
  assert.equal(slugify("مَدْرَسَة الأمل ٢٠٢٦"), "مدرسه-الامل-2026");
  assert.equal(slugify("!!!"), "item");
  assert.equal(slugify(""), "item");
});
test("slugify: runs, ends, length", () => {
  assert.equal(slugify("--a__b  c--"), "a-b-c");
  assert.equal(slugify("Café au lait"), "caf-au-lait");
  assert.equal(slugify("abc def", 4), "abc");
  assert.equal(slugify("abcdef", 3), "abc");
  assert.equal(slugify("x".repeat(80)).length, 60);
});
test("slugify: errors", () => {
  assert.throws(() => slugify("a", 0), RangeError);
  assert.throws(() => slugify("a", 2.5), RangeError);
  assert.throws(() => slugify(7), TypeError);
});
test("paginate: basics", () => {
  const a = [1, 2, 3, 4, 5];
  assert.deepEqual(paginate(a, 1, 2), { items: [1, 2], page: 1, pageSize: 2, total: 5, totalPages: 3 });
  assert.deepEqual(paginate(a, 3, 2).items, [5]);
  assert.deepEqual(paginate(a, 4, 2).items, []);
  assert.deepEqual(paginate([], 1, 10), { items: [], page: 1, pageSize: 10, total: 0, totalPages: 1 });
  assert.deepEqual(a, [1, 2, 3, 4, 5]);
  assert.notEqual(paginate(a, 1, 5).items, a);
});
test("paginate: errors", () => {
  assert.throws(() => paginate([1], 0, 1), RangeError);
  assert.throws(() => paginate([1], 1.5, 1), RangeError);
  assert.throws(() => paginate([1], 1, 0), RangeError);
  assert.throws(() => paginate([1], 1, 101), RangeError);
  assert.doesNotThrow(() => paginate([1], 1, 100));
});
