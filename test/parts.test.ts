import assert from "node:assert/strict";
import { test } from "node:test";
import { major } from "semver/functions/major";
import { minor } from "semver/functions/minor";
import { patch } from "semver/functions/patch";
import { prerelease } from "semver/functions/prerelease";

test("The numbers of a version are read", () => {
  assert.deepEqual(major(" v8.2.3 "), 8);
  assert.deepEqual(minor("1.2.3"), 2);
  assert.deepEqual(patch("1.2.3-4"), 3);
  assert.deepEqual(major("=21.2.3", true), 21);
  assert.throws(() => major("1.2"), { name: "TypeError", message: "Invalid Version: 1.2" });
});

test("The prerelease of a version is read", () => {
  assert.deepEqual(prerelease("1.2.2-alpha.1"), ["alpha", 1]);
  assert.deepEqual(prerelease("0.6.1beta", true), ["beta"]);
  assert.deepEqual(prerelease("1.0.0"), null);
  assert.deepEqual(prerelease("~2.0.0-alpha.1"), null);
});
