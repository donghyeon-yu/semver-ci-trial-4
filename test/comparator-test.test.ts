import assert from "node:assert/strict";
import { test } from "node:test";
import { Comparator } from "semver/classes/comparator";
import { SemVer } from "semver/classes/semver";

test("A comparator tests a version by its operator", () => {
  const c = new Comparator(">=1.2.3");
  assert.deepEqual(c.test("1.2.4"), true);
  assert.deepEqual(c.test("1.2.2"), false);
  assert.deepEqual(c.test("1.2.4-beta"), true);
  assert.deepEqual(c.test("not a version"), false);
  assert.deepEqual(c.test(Comparator.ANY), true);
  assert.deepEqual(new Comparator("").test("0.0.0-0"), true);
  assert.deepEqual(new Comparator("<2.0.0").test(new SemVer("2.0.0-beta")), true);
});
