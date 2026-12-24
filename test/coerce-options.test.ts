import assert from "node:assert/strict";
import { test } from "node:test";
import { coerce } from "semver/functions/coerce";

test("The version found last is taken from the right", () => {
  assert.deepEqual(coerce("1.2.3.4", { rtl: true }).version, "2.3.4");
  assert.deepEqual(coerce("1.2.3/a/b/c/2.3.4", { rtl: true }).version, "2.3.4");
  assert.deepEqual(coerce("1.2.3.4.5/6", { rtl: true }).version, "6.0.0");
  assert.deepEqual(coerce("1.2.3.4xyz", { rtl: true }).version, "2.3.4");
});

test("A prerelease and build metadata are kept", () => {
  assert.deepEqual(coerce("1.2.3-rc.5+rev.6/a", { includePrerelease: true }).raw, "1.2.3-rc.5+rev.6");
  assert.deepEqual(coerce("1-rc.5", { includePrerelease: true }).version, "1.0.0-rc.5");
  assert.deepEqual(coerce("1.2.3.4-rc.5", { includePrerelease: true }).version, "1.2.3");
  assert.deepEqual(coerce("1.2.3.4-rc/7.5+rev.6", { rtl: true, includePrerelease: true }).raw, "7.5.0+rev.6");
});

test("A build identifier is cut at 250 characters", () => {
  assert.deepEqual(coerce("1.2.3+" + "b".repeat(300), { includePrerelease: true }).build[0].length, 250);
  assert.deepEqual(coerce("1.2.3-" + "b".repeat(300), { includePrerelease: true }), null);
});
