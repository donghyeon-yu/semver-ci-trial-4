import assert from "node:assert/strict";
import { test } from "node:test";
import { Range } from "semver/classes/range";

test("Ranges intersect when two of their sets do", () => {
  assert.deepEqual(new Range("^1.2.0").intersects(new Range(">=1.5.0 <3.0.0")), true);
  assert.deepEqual(new Range("<1.0.0").intersects(new Range(">=2.0.0")), false);
  assert.deepEqual(new Range(">2 <1").intersects(new Range("*")), false);
  assert.deepEqual(new Range("1.x || 3.x").intersects(new Range("3.1.0")), true);
  assert.throws(() => new Range("1.0.0").intersects(">=1.0.0"), { name: "TypeError", message: "a Range is required" });
});
