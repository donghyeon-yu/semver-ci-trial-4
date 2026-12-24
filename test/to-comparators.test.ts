import assert from "node:assert/strict";
import { test } from "node:test";
import { toComparators } from "semver/ranges/to-comparators";

test("Each set is written as its comparators", () => {
  assert.deepEqual(toComparators("1.2.x || 2.x"), [[">=1.2.0", "<1.3.0-0"], [">=2.0.0", "<3.0.0-0"]]);
  assert.deepEqual(toComparators("1.0.0 - 2.0.0"), [[">=1.0.0", "<=2.0.0"]]);
  assert.deepEqual(toComparators("*"), [[""]]);
  assert.throws(() => toComparators("blerg"), { name: "TypeError", message: "Invalid comparator: blerg" });
});
