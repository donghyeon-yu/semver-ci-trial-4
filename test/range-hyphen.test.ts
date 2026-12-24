import assert from "node:assert/strict";
import { test } from "node:test";
import { Range } from "semver/classes/range";

test("Two versions joined by a hyphen are bounds", () => {
  assert.deepEqual(new Range("1.2.3 - 2.3.4").range, ">=1.2.3 <=2.3.4");
  assert.deepEqual(new Range("1.2 - 3.4.5").range, ">=1.2.0 <=3.4.5");
  assert.deepEqual(new Range("1.2.3 - 3.4").range, ">=1.2.3 <3.5.0-0");
  assert.deepEqual(new Range("1.2.3 - 3").range, ">=1.2.3 <4.0.0-0");
  assert.deepEqual(new Range("* - 2").range, "<3.0.0-0");
  assert.deepEqual(new Range("1.2.3-pre - 2.0.0-pre").range, ">=1.2.3-pre <=2.0.0-pre");
  assert.deepEqual(new Range("1.2.3 - 2.3.4", { includePrerelease: true }).range, ">=1.2.3-0 <2.3.5-0");
});

test("A bound keeps the prefix of its version", () => {
  assert.deepEqual(new Range("v1.2.3 - v2.0.0-a").range, ">=1.2.3 <=2.0.0-a");
  assert.throws(() => new Range("=1.2.3 - 2"), { name: "TypeError", message: "Invalid comparator: >==1.2.3" });
});
