import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";

test("Major, minor and patch numbers go up", () => {
  const v = new SemVer("1.2.3+build.1");
  assert.deepEqual(new SemVer("1.2.3").inc("major").version, "2.0.0");
  assert.deepEqual(new SemVer("1.2.3").inc("minor").version, "1.3.0");
  assert.deepEqual(new SemVer("1.2.3").inc("patch").version, "1.2.4");
  assert.deepEqual(v.inc("minor") === v, true);
  assert.deepEqual([v.version, v.raw], ["1.3.0", "1.3.0+build.1"]);
});

test("A prerelease is released by a release type", () => {
  assert.deepEqual(new SemVer("1.0.0-1").inc("major").version, "1.0.0");
  assert.deepEqual(new SemVer("1.2.0-1").inc("minor").version, "1.2.0");
  assert.deepEqual(new SemVer("1.2.3-1").inc("patch").version, "1.2.3");
  assert.deepEqual(new SemVer("1.2.3-beta").inc("release").version, "1.2.3");
  assert.deepEqual(new SemVer("1.2.3-1").inc("major").version, "2.0.0");
  assert.throws(() => new SemVer("1.2.3").inc("release"), { name: "Error", message: "version 1.2.3 is not a prerelease" });
  assert.throws(() => new SemVer("1.2.3").inc("fake"), { name: "Error", message: "invalid increment argument: fake" });
});
