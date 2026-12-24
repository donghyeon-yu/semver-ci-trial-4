import assert from "node:assert/strict";
import { test } from "node:test";
import { Range } from "semver/classes/range";

test("Whitespace after an operator is removed in a range", () => {
  assert.deepEqual(new Range(">= 1.2.3 < \t 2.0.0").range, ">=1.2.3 <2.0.0");
  assert.deepEqual(new Range("~ 1.2 >= 1.2.3").range, ">=1.2.0 <1.3.0-0 >=1.2.3");
  assert.deepEqual(new Range("^ 0.2.3 < 0.3.0").range, ">=0.2.3 <0.3.0-0 <0.3.0");
  assert.deepEqual(new Range("1.2.3+build - 2.0.0+build").range, ">=1.2.3 <=2.0.0");
  assert.deepEqual(new Range("1.2.3 " + " ".repeat(1000) + " <1.3.0").range, "1.2.3 <1.3.0");
});

test("A version glued to the operator after it is not a comparator", () => {
  assert.throws(() => new Range("\t1.2.3-dev=\n1 "), { name: "TypeError", message: "Invalid comparator: 1.2.3-dev=1" });
  assert.throws(() => new Range("\t1.2.3-dev=\n1 ", { loose: true }), { name: "TypeError", message: "Invalid SemVer Range: 1.2.3-dev= 1" });
  assert.deepEqual(new Range("1.2.3-dev= 1 || 2.0.0", true).range, "2.0.0");
});
