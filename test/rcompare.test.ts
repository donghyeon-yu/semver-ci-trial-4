import assert from "node:assert/strict";
import { test } from "node:test";
import { compareLoose } from "semver/functions/compare-loose";
import { rcompare } from "semver/functions/rcompare";

test("The order is turned around or loose", () => {
  assert.deepEqual(rcompare("1.0.0", "1.0.1"), 1);
  assert.deepEqual(rcompare("1.0.0+0", "1.0.0"), 0);
  assert.deepEqual(compareLoose("01.02.03", "1.2.3"), 0);
  assert.deepEqual(compareLoose("1.2.3foo", "1.2.3-foo"), 0);
});
