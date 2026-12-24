import assert from "node:assert/strict";
import { test } from "node:test";
import { Range } from "semver/classes/range";
import { satisfies } from "semver/functions/satisfies";
import { intersects } from "semver/ranges/intersects";
import { maxSatisfying } from "semver/ranges/max-satisfying";
import { subset } from "semver/ranges/subset";
import { validRange } from "semver/ranges/valid";

test("A comma joins two comparators", () => {
  assert.deepEqual(new Range(">= 1.2.0, < 1.2.5").range, ">=1.2.0 <1.2.5");
  assert.deepEqual(new Range(">=1.2.0,<1.2.5").range, ">=1.2.0 <1.2.5");
  assert.deepEqual(new Range(">=1.2.0 , <1.2.5, <1.2.4").range, ">=1.2.0 <1.2.5 <1.2.4");
  assert.deepEqual(new Range("= 0.2.0").range, "0.2.0");
});

test("The commas stay in the text that a range was given", () => {
  const r = new Range(" >= 1.2.0,  < 1.2.5 ");
  assert.deepEqual(r.raw, ">= 1.2.0, < 1.2.5");
  assert.deepEqual(String(r), ">=1.2.0 <1.2.5");
  assert.deepEqual(validRange(">= 1.2.0, < 1.2.5"), ">=1.2.0 <1.2.5");
});

test("Commas stand beside bars and exclusions", () => {
  assert.deepEqual(new Range("^1.0.0, <1.4.0 || ^2.0.0").range, ">=1.0.0 <2.0.0-0 <1.4.0||>=2.0.0 <3.0.0-0");
  assert.deepEqual(new Range(">=1.0.0, !=1.2.3, <2").range, ">=1.0.0 <1.2.3||>1.2.3 <2.0.0-0");
  assert.deepEqual(new Range("~1.2, 1.x").range, ">=1.2.0 <1.3.0-0 >=1.0.0 <2.0.0-0");
});

test("A comma without a comparator on each side is not read", () => {
  assert.throws(() => new Range(",1.2.3"), { name: "TypeError", message: "Invalid comparator: ,1.2.3" });
  assert.throws(() => new Range("1.2.3,"), { name: "TypeError", message: "Invalid comparator: 1.2.3," });
  assert.throws(() => new Range("1.2.3,,1.2.4"), { name: "TypeError", message: "Invalid comparator: 1.2.3,,1.2.4" });
  assert.deepEqual(validRange("1.2.3 ||, 1.2.4"), null);
});

test("The functions on ranges read commas", () => {
  const range = ">= 1.2.0, < 1.2.5";
  assert.deepEqual(satisfies("1.2.4", range), true);
  assert.deepEqual(satisfies("1.2.5", range), false);
  assert.deepEqual(maxSatisfying(["1.2.0", "1.2.4", "1.2.5"], range), "1.2.4");
  assert.deepEqual(subset("1.2.3", range), true);
  assert.deepEqual(intersects(range, "^1.2.4"), true);
});
