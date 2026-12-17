import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { slugify } from "./slugify.mjs";

describe("slugify", () => {
  it("converts a title with punctuation and mixed case", () => {
    assert.equal(slugify("Hello, World!"), "hello-world");
  });

  it("strips diacritics and trims surrounding whitespace", () => {
    assert.equal(slugify("  Crème  Brûlée  "), "creme-brulee");
  });

  it("collapses runs of hyphens and underscores into a single hyphen", () => {
    assert.equal(slugify("A--B__C"), "a-b-c");
  });

  it("keeps digits alongside letters", () => {
    assert.equal(slugify("2026 Plan"), "2026-plan");
  });

  it("preserves non-Latin letters such as Arabic", () => {
    assert.equal(slugify("مرحبا بالعالم"), "مرحبا-بالعالم");
  });

  it("returns an empty string when input is empty or has no letters or numbers", () => {
    assert.equal(slugify(""), "");
    assert.equal(slugify("!!!"), "");
    assert.equal(slugify("   "), "");
    assert.equal(slugify("---"), "");
  });

  it("handles pre-decomposed combining marks", () => {
    assert.equal(slugify("Cafe\u0301"), "cafe");
  });

  it("throws TypeError for non-string inputs", () => {
    assert.throws(() => slugify(123), TypeError);
    assert.throws(() => slugify(null), TypeError);
    assert.throws(() => slugify(undefined), TypeError);
  });
});
