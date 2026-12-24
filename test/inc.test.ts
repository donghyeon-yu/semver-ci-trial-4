import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";
import { inc } from "semver/functions/inc";

test("A text is incremented to a new text", () => {
  assert.deepEqual(inc("1.2.3", "minor"), "1.3.0");
  assert.deepEqual(inc("=1.2.3", "patch", true), "1.2.4");
  assert.deepEqual(inc("1.2.3", "prerelease", "beta"), "1.2.4-beta.0");
  assert.deepEqual(inc("1.2.3", "premajor", "rc", "1"), "2.0.0-rc.1");
  assert.deepEqual(inc("1.2.3", "prerelease", { loose: false }, "dev", false), "1.2.4-dev");
});

test("A version that cannot be incremented gives null", () => {
  const v = new SemVer("1.2.3");
  assert.deepEqual(inc("bad", "patch"), null);
  assert.deepEqual(inc("1.2.3", "fake"), null);
  assert.deepEqual(inc(v, "major"), "2.0.0");
  assert.deepEqual(v.version, "1.2.3");
});

test("A text is incremented from a base", () => {
  assert.deepEqual(inc("2.0.0-beta.1", "prerelease", "beta", "42"), "2.0.0-beta.42");
  assert.deepEqual(inc("1.2.3", "preminor", {}, "rc", 3), "1.3.0-rc.3");
  assert.deepEqual(inc("2.0.0-beta.42", "prerelease", "beta", "42"), "2.0.0-beta.43");
  assert.deepEqual(inc("2.0.0-beta.1", "prerelease", "beta", "forty"), null);
});
