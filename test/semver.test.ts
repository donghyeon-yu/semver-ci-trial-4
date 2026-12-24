import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";

test("A version is read into numbers, identifiers and build metadata", () => {
  const v = new SemVer(" v1.2.3-beta.4+build.05 ");
  assert.deepEqual([v.major, v.minor, v.patch], [1, 2, 3]);
  assert.deepEqual(v.prerelease, ["beta", 4]);
  assert.deepEqual(v.build, ["build", "05"]);
  assert.deepEqual(v.raw, " v1.2.3-beta.4+build.05 ");
  assert.deepEqual([v.version, String(v), v.format()], ["1.2.3-beta.4", "1.2.3-beta.4", "1.2.3-beta.4"]);
  assert.deepEqual([v.loose, v.includePrerelease], [false, false]);
});

test("A large numeric prerelease identifier stays a text", () => {
  assert.deepEqual(new SemVer("1.2.3-beta.9007199254740991").prerelease, ["beta", "9007199254740991"]);
  assert.deepEqual(new SemVer("1.2.3-9007199254740990").prerelease, [9007199254740990]);
  assert.throws(() => SemVer("1.2.3"), { name: "TypeError", message: "Class constructor SemVer cannot be invoked without 'new'" });
});
