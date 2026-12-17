/**
 * Convert a title or phrase into a URL-friendly slug.
 *
 * @param {string} text
 * @returns {string}
 */
export function slugify(text) {
  if (typeof text !== "string") {
    const received = text === null ? "null" : typeof text;
    throw new TypeError(`slugify expects a string, received ${received}`);
  }

  return text
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}
