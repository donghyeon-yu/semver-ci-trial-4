import assert from "node:assert/strict";
import { test } from "node:test";
import { Comparator } from "semver/classes/comparator";

test("Comparators intersect when their bounds overlap", () => {
  assert.deepEqual(new Comparator(">1.0.0").intersects(new Comparator("<2.0.0")), true);
  assert.deepEqual(new Comparator(">=2.0.0").intersects(new Comparator("<1.0.0")), false);
  assert.deepEqual(new Comparator(">=1.0.0").intersects(new Comparator("<=1.0.0")), true);
  assert.deepEqual(new Comparator(">1.0.0").intersects(new Comparator("<=1.0.0")), false);
  assert.deepEqual(new Comparator(">1.0.0").intersects(new Comparator(">2.0.0")), true);
  assert.deepEqual(new Comparator("1.2.3").intersects(new Comparator(">=1.0.0")), true);
  assert.deepEqual(new Comparator("").intersects(new Comparator("<0.0.1")), true);
});

test("A comparator below zero intersects nothing", () => {
  assert.deepEqual(new Comparator("<0.0.0-beta").intersects(new Comparator(">=0.0.0-alpha")), false);
  assert.deepEqual(new Comparator("<0.0.0-beta").intersects(new Comparator(">=0.0.0-alpha"), { includePrerelease: true }), true);
  assert.throws(() => new Comparator(">=1.2.3").intersects("1.2.3"), { name: "TypeError", message: "a Comparator is required" });
});
