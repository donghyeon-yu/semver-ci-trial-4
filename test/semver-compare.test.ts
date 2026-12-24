import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";

test("Major, minor and patch numbers are compared first", () => {
  const v = new SemVer("1.2.3");
  assert.deepEqual(v.compare("1.2.4"), -1);
  assert.deepEqual(v.compare("1.10.0"), -1);
  assert.deepEqual(v.compare("0.9.9"), 1);
  assert.deepEqual(v.compare("1.2.3+build"), 0);
  assert.deepEqual(v.compareMain("1.2.3-pre"), 0);
  assert.throws(() => v.compare("=1.2.3"), { name: "TypeError", message: "Invalid Version: =1.2.3" });
  assert.deepEqual(new SemVer("1.2.3", true).compare("=1.2.3"), 0);
});

test("A prerelease is lower than its release", () => {
  assert.deepEqual(new SemVer("1.0.0-alpha").compare("1.0.0-alpha.1"), -1);
  assert.deepEqual(new SemVer("1.0.0-alpha.1").compare("1.0.0-alpha.beta"), -1);
  assert.deepEqual(new SemVer("1.0.0-beta.11").compare("1.0.0-beta.2"), 1);
  assert.deepEqual(new SemVer("1.0.0-rc.1").compare("1.0.0"), -1);
  assert.deepEqual(new SemVer("1.2.3-alpha.0.pr.1").comparePre("9.9.9-alpha.0.pr.1"), 0);
});
