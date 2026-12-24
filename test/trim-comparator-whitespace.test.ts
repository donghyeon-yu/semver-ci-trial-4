import assert from "node:assert/strict";
import { test } from "node:test";
import { trimComparatorWhitespace } from "semver/internal/trim-comparator-whitespace";

test("The whitespace after an operator is removed", () => {
  assert.deepEqual(trimComparatorWhitespace(">= 1.2.3 < 2.0.0"), ">=1.2.3 <2.0.0");
  assert.deepEqual(trimComparatorWhitespace(" > 1"), " >1");
  assert.deepEqual(trimComparatorWhitespace("> = 1"), ">= 1");
  assert.deepEqual(trimComparatorWhitespace("> invalid"), "> invalid");
});

test("The prefix and the parts of a version are not read again", () => {
  assert.deepEqual(trimComparatorWhitespace("= = 1"), "== 1");
  assert.deepEqual(trimComparatorWhitespace(">= v = 1"), ">=v = 1");
  assert.deepEqual(trimComparatorWhitespace("v = 1"), "v = 1");
  assert.deepEqual(trimComparatorWhitespace("1.2.3-dev= 1"), "1.2.3-dev=1");
  assert.deepEqual(trimComparatorWhitespace("1.2v= 1"), "1.2v= 1");
});
