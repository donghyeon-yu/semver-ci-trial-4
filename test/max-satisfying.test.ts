import assert from "node:assert/strict";
import { test } from "node:test";
import { maxSatisfying } from "semver/ranges/max-satisfying";
import { minSatisfying } from "semver/ranges/min-satisfying";

test("The highest and the lowest satisfying versions are found", () => {
  assert.deepEqual(maxSatisfying(["1.2.3", "1.2.4", "1.3.0"], "~1.2.0"), "1.2.4");
  assert.deepEqual(minSatisfying(["1.2.3", "1.2.4", "1.3.0"], "~1.2.0"), "1.2.3");
  assert.deepEqual(maxSatisfying(["1.2.3+b", "1.2.3+a"], "1.2.3"), "1.2.3+b");
  assert.deepEqual(maxSatisfying(["2.0.0b1", "2.0.0"], "~2.0.0", true), "2.0.0");
});

test("No satisfying version gives null", () => {
  assert.deepEqual(maxSatisfying(["1.0.0"], "2.x"), null);
  assert.deepEqual(minSatisfying([], "1.x"), null);
  assert.deepEqual(maxSatisfying(["1.0.0"], "some frogs"), null);
});
