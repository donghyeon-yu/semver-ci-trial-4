import assert from "node:assert/strict";
import { test } from "node:test";
import { Range } from "semver/classes/range";
import { SemVer } from "semver/classes/semver";

test("A version within the bounds of a set satisfies it", () => {
  const r = new Range(">=1.2.3 <2.0.0 || 3.x");
  assert.deepEqual(r.test("1.5.0"), true);
  assert.deepEqual(r.test("2.0.0"), false);
  assert.deepEqual(r.test("3.1.0"), true);
  assert.deepEqual(r.test("not a version"), false);
  assert.deepEqual(r.test(""), false);
});

test("A prerelease satisfies only a set that names its version", () => {
  assert.deepEqual(new Range(">=1.2.3-alpha <1.3.0").test("1.2.3-beta"), true);
  assert.deepEqual(new Range(">=1.2.3-alpha <1.3.0").test("1.2.4-beta"), false);
  assert.deepEqual(new Range("*").test("1.0.0-0"), false);
  assert.deepEqual(new Range("*", { includePrerelease: true }).test("1.0.0-0"), true);
  assert.deepEqual(new Range("^1.2.3-beta").test(new SemVer("1.2.3-rc.1")), true);
});
