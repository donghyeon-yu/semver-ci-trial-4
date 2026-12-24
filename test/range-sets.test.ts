import assert from "node:assert/strict";
import { test } from "node:test";
import { Range } from "semver/classes/range";

test("Sets of nothing and of everything are simplified", () => {
  assert.deepEqual(new Range("1.2.3 1.2.3 >=1.0.0").range, "1.2.3 >=1.0.0");
  assert.deepEqual(new Range(">=0.0.0").range, "");
  assert.deepEqual(new Range("* 1.2.3").range, "1.2.3");
  assert.deepEqual(new Range("<0.0.0-0 1.2.3").range, "<0.0.0-0");
  assert.deepEqual(new Range("1.2.3 || <0.0.0-0").range, "1.2.3");
  assert.deepEqual(new Range("<x <* || >* 2.x").range, "<0.0.0-0");
  assert.deepEqual(new Range(">x 2.x || * || <x").range, "");
});
