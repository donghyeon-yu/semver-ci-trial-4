import assert from "node:assert/strict";
import { test } from "node:test";
import { Range } from "semver/classes/range";

test("A tilde range keeps the minor number", () => {
  assert.deepEqual(new Range("~1.2.3").range, ">=1.2.3 <1.3.0-0");
  assert.deepEqual(new Range("~1.2").range, ">=1.2.0 <1.3.0-0");
  assert.deepEqual(new Range("~1").range, ">=1.0.0 <2.0.0-0");
  assert.deepEqual(new Range("~>3.2.1").range, ">=3.2.1 <3.3.0-0");
  assert.deepEqual(new Range("~1.2.3-beta.2").range, ">=1.2.3-beta.2 <1.3.0-0");
  assert.deepEqual(new Range("~ 1.0").range, ">=1.0.0 <1.1.0-0");
  assert.deepEqual(new Range("~1.2", { includePrerelease: true }).range, ">=1.2.0-0 <1.3.0-0");
});
