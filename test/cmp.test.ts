import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";
import { cmp } from "semver/functions/cmp";

test("Each operator gives its relation", () => {
  assert.deepEqual(cmp("1.2.3", "", "1.2.3+b"), true);
  assert.deepEqual(cmp("1.2.3", "==", "v1.2.3"), true);
  assert.deepEqual(cmp("1.2.3", "!=", "1.2.4"), true);
  assert.deepEqual(cmp("1.2.4", ">", "1.2.3"), true);
  assert.deepEqual(cmp("1.2.3", "<=", "1.2.3"), true);
});

test("Strict equality compares the texts", () => {
  assert.deepEqual(cmp("1.2.3", "===", "v1.2.3"), false);
  assert.deepEqual(cmp(new SemVer("v1.2.3"), "===", new SemVer("1.2.3")), true);
  assert.deepEqual(cmp("1.2.3", "!==", "v1.2.3"), true);
  assert.throws(() => cmp("1.2.3", "a frog", "4.5.6"), { name: "TypeError", message: "Invalid operator: a frog" });
});
