import assert from "node:assert/strict";
import { test } from "node:test";
import { gtr } from "semver/ranges/gtr";
import { ltr } from "semver/ranges/ltr";

test("A version is higher or lower than every version of a range", () => {
  assert.deepEqual(gtr("2.0.0", "^1.0.0"), true);
  assert.deepEqual(gtr("1.0.0", "^1.0.0"), false);
  assert.deepEqual(ltr("0.9.0", "^1.0.0"), true);
  assert.deepEqual(ltr("2.0.0", "^1.0.0"), false);
});
