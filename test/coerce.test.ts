import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";
import { coerce } from "semver/functions/coerce";

test("The first version in a text is taken", () => {
  const v = new SemVer("1.2.3");
  assert.deepEqual(coerce("v3.4 replaces v3.3.1").version, "3.4.0");
  assert.deepEqual(coerce("42.6.7.9.3-alpha").version, "42.6.7");
  assert.deepEqual(coerce(".1").version, "1.0.0");
  assert.deepEqual(coerce(10).version, "10.0.0");
  assert.deepEqual(coerce(v) === v, true);
  assert.deepEqual(coerce("version one"), null);
  assert.deepEqual(coerce({ version: "1.2.3" }), null);
});

test("A run of more than 16 digits is not a number", () => {
  assert.deepEqual(coerce("1".repeat(17) + ".2").version, "2.0.0");
  assert.deepEqual(coerce("1." + "2".repeat(17) + ".3").version, "1.0.0");
  assert.deepEqual(coerce("9".repeat(16)), null);
  assert.deepEqual(coerce("1".repeat(17)), null);
});
