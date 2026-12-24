import assert from "node:assert/strict";
import { test } from "node:test";
import { satisfies } from "semver/functions/satisfies";

test("A version satisfies a range or not", () => {
  assert.deepEqual(satisfies("1.2.3", "^1.0.0"), true);
  assert.deepEqual(satisfies("2.0.0", "^1.0.0"), false);
  assert.deepEqual(satisfies("1.2.4-beta", "^1.2.3"), false);
  assert.deepEqual(satisfies("1.2.4-beta", "^1.2.3", { includePrerelease: true }), true);
  assert.deepEqual(satisfies("1.2.3-beta.2", "^1.2.3-beta.1"), true);
});

test("A range that cannot be read is never satisfied", () => {
  assert.deepEqual(satisfies("1.2.3", "blerg"), false);
  assert.deepEqual(satisfies(undefined, "*"), false);
  assert.deepEqual(satisfies("1.2.3", "v".repeat(1000)), false);
});
