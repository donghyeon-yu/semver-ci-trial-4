import assert from "node:assert/strict";
import { test } from "node:test";
import { Comparator } from "semver/classes/comparator";
import { Range } from "semver/classes/range";
import { intersects } from "semver/ranges/intersects";

test("Ranges and comparators are tested for an intersection", () => {
  assert.deepEqual(intersects("1.x", "<1.5.0"), true);
  assert.deepEqual(intersects(">=2.0.0", "<1.0.0"), false);
  assert.deepEqual(intersects(new Comparator(">1.0.0"), new Comparator("<1.0.1")), true);
  assert.deepEqual(intersects(new Range("^1"), "1.5.0", true), true);
  assert.throws(() => intersects("blerg", "*"), { name: "TypeError", message: "Invalid comparator: blerg" });
});
