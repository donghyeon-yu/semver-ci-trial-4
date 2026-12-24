import assert from "node:assert/strict";
import { test } from "node:test";
import { Range } from "semver/classes/range";
import { simplifyRange } from "semver/ranges/simplify";

test("Runs of satisfying versions are written as bounds", () => {
  const versions = ["1.0.0", "1.0.1", "1.0.2", "1.1.0", "2.0.0", "2.1.0", "3.0.0"];
  assert.deepEqual(simplifyRange(versions, "1.0.0 || 1.0.1 || 1.0.2"), "<=1.0.2");
  assert.deepEqual(simplifyRange(versions, "1.1.0 || 2.0.0 || 2.1.0"), "1.1.0 - 2.1.0");
  assert.deepEqual(simplifyRange(versions, "2.x || 3.x"), ">=2.0.0");
  assert.deepEqual(simplifyRange(versions, "1 || 2 || 3"), "*");
  assert.deepEqual(simplifyRange(versions, ">=2.0.0 <2.1.0"), "2.0.0");
  assert.deepEqual(simplifyRange(versions, new Range("1.0.0 || 1.0.1 || 1.0.2")), "<=1.0.2");
});

test("A text that is not shorter keeps the range", () => {
  const versions = ["2.0.0", "1.0.0", "3.0.0"];
  assert.deepEqual(simplifyRange(versions, "1.x"), "1.x");
  assert.deepEqual(simplifyRange(versions, "1.0.0 || 3.0.0"), "1.0.0 || 3.0.0");
  assert.deepEqual(versions, ["1.0.0", "2.0.0", "3.0.0"]);
});
