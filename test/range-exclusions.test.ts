import assert from "node:assert/strict";
import { test } from "node:test";
import { Comparator } from "semver/classes/comparator";
import { Range } from "semver/classes/range";
import { satisfies } from "semver/functions/satisfies";
import { gtr } from "semver/ranges/gtr";
import { intersects } from "semver/ranges/intersects";
import { ltr } from "semver/ranges/ltr";
import { maxSatisfying } from "semver/ranges/max-satisfying";
import { minVersion } from "semver/ranges/min-version";
import { subset } from "semver/ranges/subset";

test("A version between two bounds is left out", () => {
  const r = new Range("^1.0.0 !=1.2.3");
  assert.deepEqual(r.range, ">=1.0.0 <1.2.3||>1.2.3 <2.0.0-0");
  assert.deepEqual(r.test("1.2.3"), false);
  assert.deepEqual(r.test("1.2.2"), true);
  assert.deepEqual(r.test("1.2.4"), true);
  assert.deepEqual(r.test("2.0.0"), false);
});

test("An exclusion alone admits every other version", () => {
  assert.deepEqual(new Range("!=1.2.3").range, "<1.2.3||>1.2.3");
  assert.deepEqual(new Range("* !=1.2.3").range, "<1.2.3||>1.2.3");
  assert.deepEqual(satisfies("0.0.1", "!=1.2.3"), true);
  assert.deepEqual(satisfies("1.2.3", "!=1.2.3"), false);
});

test("Several versions are left out of one part", () => {
  assert.deepEqual(new Range(">=1.0.0 !=1.4.0 !=1.2.3").range, ">=1.0.0 <1.2.3||>1.2.3 <1.4.0||>1.4.0");
  assert.deepEqual(new Range("!=1.4.0 >=1.0.0 !=1.2.3 <2.0.0").range, ">=1.0.0 <1.2.3||>1.2.3 <1.4.0||>1.4.0 <2.0.0");
  assert.deepEqual(new Range(">=1.0.0 !=1.2.3 !=1.2.3").range, ">=1.0.0 <1.2.3||>1.2.3");
});

test("A partial version leaves out each of its versions", () => {
  assert.deepEqual(new Range("^1.0.0 !=1.2.x").range, ">=1.0.0 <1.2.0-0||>=1.3.0 <2.0.0-0");
  assert.deepEqual(new Range("!=1").range, "<1.0.0-0||>=2.0.0");
  assert.deepEqual(new Range("^1.0.0 !=1.2 !=1.2.3").range, ">=1.0.0 <1.2.0-0||>=1.3.0 <2.0.0-0");
  assert.deepEqual(satisfies("1.2.9", "^1.0.0 !=1.2"), false);
});

test("A version that a part does not admit changes nothing in it", () => {
  assert.deepEqual(new Range("^1.0.0 !=3.0.0").range, ">=1.0.0 <2.0.0-0");
  assert.deepEqual(new Range("1.5.0 !=1.2.3").range, "1.5.0");
  assert.deepEqual(new Range("<1.0.0 !=1.0.0").range, "<1.0.0");
});

test("A version left out at a bound takes the bound with it", () => {
  assert.deepEqual(new Range(">=1.0.0 !=1.0.0").range, ">1.0.0");
  assert.deepEqual(new Range("<=2.0.0 !=2.0.0").range, "<2.0.0");
  assert.deepEqual(new Range("1.2.x !=1.2.0").range, ">1.2.0 <1.3.0-0");
});

test("A part with every version left out admits nothing", () => {
  assert.deepEqual(new Range("1.2.3 !=1.2.3").range, "<0.0.0-0");
  assert.deepEqual(new Range("^1.0.0 !=1").range, "<0.0.0-0");
  assert.deepEqual(new Range("!=*").range, "<0.0.0-0");
  assert.deepEqual(new Range("1.2.3 !=1.2.3 || 2.0.0").range, "2.0.0");
});

test("A version left out of one part stays in another", () => {
  const r = new Range("^1.0.0 !=1.2.3 || 1.2.3");
  assert.deepEqual(r.range, ">=1.0.0 <1.2.3||>1.2.3 <2.0.0-0||1.2.3");
  assert.deepEqual(r.test("1.2.3"), true);
  assert.deepEqual(r.set.length, 3);
});

test("An exclusion stands beside a hyphen range", () => {
  assert.deepEqual(new Range("1.0.0 - 2.0.0 !=1.5.0").range, ">=1.0.0 <1.5.0||>1.5.0 <=2.0.0");
  assert.deepEqual(new Range("!=1.5.0 1.0.0 - 2.0.0").range, ">=1.0.0 <1.5.0||>1.5.0 <=2.0.0");
});

test("Whitespace, a prefix and build metadata after an exclusion are left out", () => {
  assert.deepEqual(new Range("^1.0.0 != 1.2.3").range, ">=1.0.0 <1.2.3||>1.2.3 <2.0.0-0");
  assert.deepEqual(new Range("^1.0.0 !=v1.2.3+build").range, ">=1.0.0 <1.2.3||>1.2.3 <2.0.0-0");
  assert.deepEqual(new Range("^1.0.0 !=01.2.3", true).range, ">=1.0.0 <1.2.3||>1.2.3 <2.0.0-0");
});

test("A prerelease is left out", () => {
  const r = new Range(">=2.0.0-beta.1 !=2.0.0-beta.3");
  assert.deepEqual(r.range, ">=2.0.0-beta.1 <2.0.0-beta.3||>2.0.0-beta.3");
  assert.deepEqual(r.test("2.0.0-beta.3"), false);
  assert.deepEqual(r.test("2.0.0-beta.4"), true);
  assert.deepEqual(new Range(">=1.0.0 !=1.2.3-beta").test("1.2.3-rc"), true);
});

test("A version is left out where every prerelease is admitted", () => {
  const options = { includePrerelease: true };
  assert.deepEqual(new Range("!=1.2.3", options).range, "<1.2.3||>1.2.3");
  assert.deepEqual(new Range("!=1.2.x", options).range, "<1.2.0-0||>=1.3.0-0");
  assert.deepEqual(new Range("!=1.2.x", options).test("1.2.0-rc.1"), false);
});

test("Another text after an exclusion operator is not read", () => {
  assert.throws(() => new Range("!=blerg"), { name: "TypeError", message: "Invalid comparator: !=blerg" });
  assert.throws(() => new Range("!=^1.2.3"), { name: "TypeError", message: "Invalid comparator: !=^1.2.3" });
  assert.throws(() => new Comparator("!=1.2.3"), { name: "TypeError", message: "Invalid comparator: !=1.2.3" });
  assert.deepEqual(new Range("^1.0.0 !=blerg", true).range, ">=1.0.0 <2.0.0-0");
});

test("The functions on ranges follow an exclusion", () => {
  const range = "^1.0.0 !=1.2.3";
  assert.deepEqual(maxSatisfying(["1.2.2", "1.2.3"], range), "1.2.2");
  assert.deepEqual(minVersion(">=1.2.3 !=1.2.3").version, "1.2.4");
  assert.deepEqual([gtr("1.2.3", range), ltr("1.2.3", range)], [false, false]);
  assert.deepEqual([subset(range, "^1.0.0"), subset("^1.0.0", range)], [true, false]);
  assert.deepEqual(intersects("1.2.3", range), false);
});
