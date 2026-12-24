import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";
import { truncate } from "semver/functions/truncate";

test("A version is cut down to a release type", () => {
  assert.deepEqual(truncate("1.2.3-foo", "patch"), "1.2.3");
  assert.deepEqual(truncate("1.2.3", "minor"), "1.2.0");
  assert.deepEqual(truncate("4.5.6-rc2+dadb0d", "major"), "4.0.0");
  assert.deepEqual(truncate("4.5.6-rc2+dadb0d", "prerelease"), "4.5.6-rc2");
  assert.deepEqual(truncate("4.5.6+dadb0d", "premajor"), "4.5.6");
});

test("A wrong type or version gives null", () => {
  assert.deepEqual(truncate("1.2.3", "fake"), null);
  assert.deepEqual(truncate("1.2.3", "release"), null);
  assert.deepEqual(truncate("fake", "major"), null);
  assert.deepEqual(truncate(Object.freeze(new SemVer("1.2.3-beta")), "minor"), "1.2.0");
});
