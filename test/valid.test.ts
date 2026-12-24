import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";
import { clean } from "semver/functions/clean";
import { valid } from "semver/functions/valid";

test("A valid version is written without its build metadata", () => {
  assert.deepEqual(valid("v1.2.3"), "1.2.3");
  assert.deepEqual(valid("1.2.3-beta+build"), "1.2.3-beta");
  assert.deepEqual(valid("4.2.0foo", true), "4.2.0-foo");
  assert.deepEqual(valid("1.2"), null);
  assert.deepEqual(valid(new SemVer("4.5.6")), "4.5.6");
});

test("A version is cleaned of its prefix", () => {
  assert.deepEqual(clean("  =v1.2.3   "), "1.2.3");
  assert.deepEqual(clean("0.12.0-dev.1150+3c22cecee"), "0.12.0-dev.1150");
  assert.deepEqual(clean("~1.2.3"), null);
  assert.deepEqual(clean(">1.2.3"), null);
  assert.deepEqual(clean("1.2.x"), null);
});
