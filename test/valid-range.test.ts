import assert from "node:assert/strict";
import { test } from "node:test";
import { validRange } from "semver/ranges/valid";

test("A valid range is written as its comparators", () => {
  assert.deepEqual(validRange("~1.2.3"), ">=1.2.3 <1.3.0-0");
  assert.deepEqual(validRange(""), "*");
  assert.deepEqual(validRange(">=1.2.3 || x"), "*");
  assert.deepEqual(validRange("blerg"), null);
  assert.deepEqual(validRange(">01.02.03", true), ">1.2.3");
  assert.deepEqual(validRange(">01.02.03"), null);
});
