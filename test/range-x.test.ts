import assert from "node:assert/strict";
import { test } from "node:test";
import { Range } from "semver/classes/range";

test("Missing and x parts become bounds", () => {
  assert.deepEqual(new Range("1.2.x").range, ">=1.2.0 <1.3.0-0");
  assert.deepEqual(new Range("1.x").range, ">=1.0.0 <2.0.0-0");
  assert.deepEqual(new Range("2.*.*").range, ">=2.0.0 <3.0.0-0");
  assert.deepEqual(new Range("=1.2").range, ">=1.2.0 <1.3.0-0");
  assert.deepEqual(new Range("*").range, "");
  assert.deepEqual(new Range("").range, "");
  assert.deepEqual(new Range(">= vvvv1").range, ">=1.0.0");
  assert.deepEqual(new Range("1.2.x", { includePrerelease: true }).range, ">=1.2.0-0 <1.3.0-0");
});

test("An operator with a partial version keeps its meaning", () => {
  assert.deepEqual(new Range(">1.2").range, ">=1.3.0");
  assert.deepEqual(new Range(">1").range, ">=2.0.0");
  assert.deepEqual(new Range("<=1.2").range, "<1.3.0-0");
  assert.deepEqual(new Range(">=1.2", { includePrerelease: true }).range, ">=1.2.0-0");
  assert.deepEqual(new Range("<1").range, "<1.0.0-0");
  assert.deepEqual(new Range(">*").range, "<0.0.0-0");
  assert.deepEqual(new Range(">=*").range, "");
  assert.throws(() => new Range("x.1"), { name: "TypeError", message: "Invalid comparator: x.1" });
});
