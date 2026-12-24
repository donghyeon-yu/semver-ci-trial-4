import assert from "node:assert/strict";
import { test } from "node:test";
import { Comparator } from "semver/classes/comparator";
import { Range } from "semver/classes/range";

test("A range or a comparator becomes a range", () => {
  const loose = new Range("1.2.3", { loose: true });
  const c = new Comparator(">=1.2.3");
  assert.deepEqual(new Range(loose, true) === loose, true);
  assert.deepEqual(new Range(loose) === loose, false);
  assert.deepEqual(new Range(c).raw, ">=1.2.3");
  assert.deepEqual(new Range(c).set[0][0] === c, true);
  assert.deepEqual(new Range("1.0.0").set[0] === new Range("1.0.0").set[0], true);
  assert.deepEqual(new Range("1.0.0").set[0] === new Range("1.0.0", { includePrerelease: true }).set[0], false);
});

test("A range made from a comparator has no options", () => {
  const c = new Comparator(">=1.2.3");
  assert.deepEqual(new Range(c).options, undefined);
  assert.deepEqual(new Range(c).test("1.2.4"), true);
  assert.throws(() => new Range(c).test("1.2.4-1"), { name: "TypeError", message: "Cannot read properties of undefined (reading 'includePrerelease')" });
});
