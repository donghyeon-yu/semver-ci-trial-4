import assert from "node:assert/strict";
import { test } from "node:test";
import { minVersion } from "semver/ranges/min-version";

test("The lowest version is found from the lower bounds", () => {
  assert.deepEqual(minVersion("^1.1.1").version, "1.1.1");
  assert.deepEqual(minVersion(">1.0.0").version, "1.0.1");
  assert.deepEqual(minVersion(">1.0.0-beta").version, "1.0.0-beta.0");
  assert.deepEqual(minVersion("~1.1.1 || >=2").version, "1.1.1");
  assert.deepEqual(minVersion("<2").version, "0.0.0");
  assert.deepEqual(minVersion("<0.0.0-beta").version, "0.0.0-0");
  assert.deepEqual(minVersion(">=1.1.1 <2 || >=2.2.2 <2").version, "1.1.1");
});

test("A range that admits no version gives null", () => {
  assert.deepEqual(minVersion(">4 <3"), null);
  assert.deepEqual(minVersion("2.x <2.0.0"), null);
  assert.throws(() => minVersion("blerg"), { name: "TypeError", message: "Invalid comparator: blerg" });
});
