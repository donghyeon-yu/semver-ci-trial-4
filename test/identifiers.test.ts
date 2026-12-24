import assert from "node:assert/strict";
import { test } from "node:test";
import { compareIdentifiers, rcompareIdentifiers } from "semver/internal/identifiers";

test("Identifiers of digits compare as numbers", () => {
  assert.deepEqual(compareIdentifiers("2", "10"), -1);
  assert.deepEqual(compareIdentifiers(10, 2), 1);
  assert.deepEqual(compareIdentifiers("01", 1), 0);
  assert.deepEqual(compareIdentifiers(1, 1), 0);
});

test("An identifier of digits comes before one with other characters", () => {
  assert.deepEqual(compareIdentifiers("999", "alpha"), -1);
  assert.deepEqual(compareIdentifiers("beta", "1"), 1);
  assert.deepEqual(compareIdentifiers("alpha", "beta"), -1);
  assert.deepEqual(compareIdentifiers("beta", "Beta"), 1);
  assert.deepEqual(rcompareIdentifiers("alpha", "beta"), 1);
  assert.deepEqual(rcompareIdentifiers("0", "0"), 0);
});
