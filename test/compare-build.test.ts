import assert from "node:assert/strict";
import { test } from "node:test";
import { compareBuild } from "semver/functions/compare-build";
import { rsort } from "semver/functions/rsort";
import { sort } from "semver/functions/sort";

test("Equal versions are ordered by their build metadata", () => {
  assert.deepEqual(compareBuild("1.0.0+0", "1.0.0"), 1);
  assert.deepEqual(compareBuild("1.0.0", "1.0.0+0"), -1);
  assert.deepEqual(compareBuild("1.0.1", "1.0.0+9"), 1);
  assert.deepEqual(compareBuild("1.0.0+1.0", "1.0.0+1"), 1);
});

test("A list is sorted in place", () => {
  const list = ["1.2.3+1", "1.2.3+0", "1.2.3", "5.9.6", "0.1.2"];
  assert.deepEqual(sort(list) === list, true);
  assert.deepEqual(list, ["0.1.2", "1.2.3", "1.2.3+0", "1.2.3+1", "5.9.6"]);
  assert.deepEqual(rsort(["1.2.3+1", "1.2.3+0", "1.2.3", "5.9.6", "0.1.2"]), ["5.9.6", "1.2.3+1", "1.2.3+0", "1.2.3", "0.1.2"]);
});
