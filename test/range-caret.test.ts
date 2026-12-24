import assert from "node:assert/strict";
import { test } from "node:test";
import { Range } from "semver/classes/range";

test("A caret range keeps the first number that is not zero", () => {
  assert.deepEqual(new Range("^1.2.3").range, ">=1.2.3 <2.0.0-0");
  assert.deepEqual(new Range("^0.2.3").range, ">=0.2.3 <0.3.0-0");
  assert.deepEqual(new Range("^0.0.3").range, ">=0.0.3 <0.0.4-0");
  assert.deepEqual(new Range("^1.2.3-beta.2").range, ">=1.2.3-beta.2 <2.0.0-0");
  assert.deepEqual(new Range("^0.0.3-beta").range, ">=0.0.3-beta <0.0.4-0");
  assert.deepEqual(new Range("^1.2").range, ">=1.2.0 <2.0.0-0");
  assert.deepEqual(new Range("^0.0").range, "<0.1.0-0");
  assert.deepEqual(new Range("^0.x").range, "<1.0.0-0");
  assert.deepEqual(new Range("^1.2", { includePrerelease: true }).range, ">=1.2.0-0 <2.0.0-0");
});
