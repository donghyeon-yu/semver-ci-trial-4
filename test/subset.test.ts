import assert from "node:assert/strict";
import { test } from "node:test";
import { Range } from "semver/classes/range";
import { subset } from "semver/ranges/subset";

test("A range within another is a subset", () => {
  const r = new Range("^1");
  assert.deepEqual(subset("1.2.3", "1.x"), true);
  assert.deepEqual(subset("^1.2.3", "*"), true);
  assert.deepEqual(subset("1 || 2 || 3", ">=1.0.0"), true);
  assert.deepEqual(subset(">2 <1", "3"), true);
  assert.deepEqual(subset(">=1.0.0", "1.0.0"), false);
  assert.deepEqual(subset(">=1", "^2 || ^3 || ^4"), false);
  assert.deepEqual([subset(r, "^1"), subset("^1", r), subset(r, r)], [true, true, true]);
});

test("A set is a subset of one set of the other range", () => {
  assert.deepEqual(subset("^2 || ^3", "^2 || ^3 || ^4"), true);
  assert.deepEqual(subset("1.x", ">=1.0.0 <1.5.0 || >=1.5.0 <2.0.0-0"), false);
  assert.deepEqual(subset(">=1.0.0 <=1.0.0 || 2.0.0", "1.0.0 || 2.0.0"), true);
});

test("Prereleases are admitted only where a range names them", () => {
  assert.deepEqual(subset("^1.2.3-pre.0", "1.x"), false);
  assert.deepEqual(subset("^1.2.3-pre.0", "1.x", { includePrerelease: true }), true);
  assert.deepEqual(subset("^1.2.3-pre.0", ">=1.2.3-pre.0"), true);
  assert.deepEqual(subset("*", ">=0.0.0"), true);
  assert.deepEqual(subset("*", ">=0.0.0", { includePrerelease: true }), false);
});
