import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";
import { compare } from "semver/functions/compare";

test("Two versions are compared by precedence", () => {
  assert.deepEqual(compare("1.2.3", "1.2.4"), -1);
  assert.deepEqual(compare("2.0.0", "1.9.9"), 1);
  assert.deepEqual(compare("1.2.3-beta", "1.2.3"), -1);
  assert.deepEqual(compare("1.2.3+a", "1.2.3+b"), 0);
});

test("Both versions are read with the options", () => {
  assert.deepEqual(compare("=1.2.3", "v1.2.3", true), 0);
  assert.throws(() => compare("=1.2.3", "1.2.3"), { name: "TypeError", message: "Invalid Version: =1.2.3" });
  assert.deepEqual(compare(new SemVer("1.2.3"), "1.2.3"), 0);
});
