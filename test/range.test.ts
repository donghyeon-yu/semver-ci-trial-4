import assert from "node:assert/strict";
import { test } from "node:test";
import { Range } from "semver/classes/range";

test("Sets are joined by bars and comparators by spaces", () => {
  const r = new Range(" >=1.2.3  <2.0.0 ||  1.5.0 ");
  assert.deepEqual(r.raw, ">=1.2.3 <2.0.0 || 1.5.0");
  assert.deepEqual(r.formatted, undefined);
  assert.deepEqual([r.range, String(r), r.format(), r.formatted], [">=1.2.3 <2.0.0||1.5.0", ">=1.2.3 <2.0.0||1.5.0", ">=1.2.3 <2.0.0||1.5.0", ">=1.2.3 <2.0.0||1.5.0"]);
  assert.deepEqual(r.set.map((comparators) => comparators.map(String)), [[">=1.2.3", "<2.0.0"], ["1.5.0"]]);
});

test("A text that is not a range throws", () => {
  assert.throws(() => new Range("blerg"), { name: "TypeError", message: "Invalid comparator: blerg" });
  assert.throws(() => new Range("1.2.3 || blerg"), { name: "TypeError", message: "Invalid comparator: blerg" });
  assert.throws(() => new Range("sadf||asdf", { loose: true }), { name: "TypeError", message: "Invalid SemVer Range: sadf||asdf" });
  assert.deepEqual(new Range("1.2.3 blerg", true).range, "1.2.3");
});

test("A comparator rewritten to nothing stays only at an end of its part", () => {
  assert.deepEqual(new Range("^x bad", true).range, "");
  assert.throws(() => new Range("bad ^x bad", true), { name: "TypeError", message: "Invalid SemVer Range: bad ^x bad" });
  assert.deepEqual(new Range("bad >=0.0.0 bad", true).range, "");
});
