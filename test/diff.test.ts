import assert from "node:assert/strict";
import { test } from "node:test";
import { diff } from "semver/functions/diff";

test("The first part that differs is named", () => {
  assert.deepEqual(diff("1.2.3", "0.2.3"), "major");
  assert.deepEqual(diff("1.2.3", "1.3.3"), "minor");
  assert.deepEqual(diff("1.2.3", "1.2.4-pre"), "prepatch");
  assert.deepEqual(diff("1.0.0-1", "2.0.0-1"), "premajor");
  assert.deepEqual(diff("1.1.0-pre-1", "1.1.0-pre-2"), "prerelease");
  assert.deepEqual(diff("1.0.0", "1.0.0+build"), null);
});

test("A prerelease and a release after it are told apart", () => {
  assert.deepEqual(diff("1.0.0-1", "1.0.0"), "major");
  assert.deepEqual(diff("0.1.0-1", "0.1.0"), "minor");
  assert.deepEqual(diff("1.0.1-1", "1.0.1"), "patch");
  assert.deepEqual(diff("1.0.0-1", "1.1.1"), "major");
  assert.deepEqual(diff("1.7.2-1", "1.8.1"), "minor");
  assert.deepEqual(diff("1.1.0", "1.1.0-pre"), "minor");
});

test("Diff of a text that is not a version throws", () => {
  assert.throws(() => diff("bad", "1.2.3"), { name: "TypeError", message: "Invalid Version: bad" });
  assert.throws(() => diff("1.2.3", "1.2"), { name: "TypeError", message: "Invalid Version: 1.2" });
});
