import assert from "node:assert/strict";
import { test } from "node:test";
import { Range } from "semver/classes/range";
import { gtr } from "semver/ranges/gtr";
import { intersects } from "semver/ranges/intersects";
import { maxSatisfying } from "semver/ranges/max-satisfying";
import { minVersion } from "semver/ranges/min-version";
import { subset } from "semver/ranges/subset";

test("A wildcard after identifiers stands for what follows them", () => {
  const r = new Range("2.0.0-beta.*");
  assert.deepEqual(r.range, ">=2.0.0-beta.0 <2.0.0-beta-");
  assert.deepEqual(r.test("2.0.0-beta.1"), true);
  assert.deepEqual(r.test("2.0.0-beta.10.hotfix"), true);
  assert.deepEqual(r.test("2.0.0-beta.x"), true);
  assert.deepEqual(r.test("2.0.0-alpha.9"), false);
  assert.deepEqual(r.test("2.0.0-rc.1"), false);
});

test("The beginning itself and the release are not in a wildcard", () => {
  const r = new Range("2.0.0-beta.*");
  assert.deepEqual(r.test("2.0.0-beta"), false);
  assert.deepEqual(r.test("2.0.0"), false);
  assert.deepEqual(r.test("2.0.1-beta.1"), false);
  assert.deepEqual(r.test("2.0.0-beta2"), false);
  assert.deepEqual(r.test("2.0.0-betamax.1"), false);
});

test("A wildcard alone stands for every prerelease of a version", () => {
  const r = new Range("2.0.0-*");
  assert.deepEqual(r.range, ">=2.0.0-0 <2.0.0");
  assert.deepEqual(r.test("2.0.0-0"), true);
  assert.deepEqual(r.test("2.0.0-rc.1"), true);
  assert.deepEqual(r.test("2.0.0"), false);
  assert.deepEqual(r.test("2.0.1-rc.1"), false);
});

test("A beginning that ends with a number goes on to the next number", () => {
  const r = new Range("2.0.0-rc.9.*");
  assert.deepEqual(r.range, ">=2.0.0-rc.9.0 <2.0.0-rc.10");
  assert.deepEqual(r.test("2.0.0-rc.9.1"), true);
  assert.deepEqual(r.test("2.0.0-rc.9"), false);
  assert.deepEqual(r.test("2.0.0-rc.10"), false);
  assert.deepEqual(new Range("2.0.0-9.*").range, ">=2.0.0-9.0 <2.0.0-10");
});

test("A comparison with a wildcard takes one of its ends", () => {
  assert.deepEqual(new Range(">=2.0.0-beta.*").range, ">=2.0.0-beta.0");
  assert.deepEqual(new Range(">2.0.0-beta.*").range, ">=2.0.0-beta-");
  assert.deepEqual(new Range("<2.0.0-beta.*").range, "<2.0.0-beta.0");
  assert.deepEqual(new Range("<=2.0.0-beta.*").range, "<2.0.0-beta-");
  assert.deepEqual(new Range("=2.0.0-beta.*").range, ">=2.0.0-beta.0 <2.0.0-beta-");
});

test("A comparison with a wildcard alone ends at the release", () => {
  assert.deepEqual(new Range(">2.0.0-*").range, ">=2.0.0");
  assert.deepEqual(new Range("<=2.0.0-*").range, "<2.0.0");
  assert.deepEqual(new Range("<2.0.0-*").range, "<2.0.0-0");
  assert.deepEqual(new Range(">=2.0.0-*").range, ">=2.0.0-0");
});

test("A caret or a tilde starts at the lowest version of a wildcard", () => {
  assert.deepEqual(new Range("^2.1.0-beta.*").range, ">=2.1.0-beta.0 <3.0.0-0");
  assert.deepEqual(new Range("~2.1.0-beta.*").range, ">=2.1.0-beta.0 <2.2.0-0");
  assert.deepEqual(new Range("~>2.1.0-*").range, ">=2.1.0-0 <2.2.0-0");
  assert.deepEqual(new Range("^0.0.3-*").range, ">=0.0.3-0 <0.0.4-0");
  assert.deepEqual(new Range("^2.1.0-beta.*").test("2.4.0"), true);
});

test("A wildcard stands beside other comparators", () => {
  assert.deepEqual(new Range("2.0.0-beta.* >=2.0.0-beta.4").range, ">=2.0.0-beta.0 <2.0.0-beta- >=2.0.0-beta.4");
  assert.deepEqual(new Range("2.0.0-beta.*||^2.0.0").range, ">=2.0.0-beta.0 <2.0.0-beta-||>=2.0.0 <3.0.0-0");
  assert.deepEqual(new Range("2.0.0-beta.* >=2.0.0-beta.4").test("2.0.0-beta.3"), false);
  assert.deepEqual(new Range("2.0.0-beta.*||^2.0.0").test("2.3.0"), true);
});

test("Whitespace and a prefix before a wildcard version are left out", () => {
  assert.deepEqual(new Range(">= 2.0.0-beta.* < 3").range, ">=2.0.0-beta.0 <3.0.0-0");
  assert.deepEqual(new Range("v2.0.0-beta.*").range, ">=2.0.0-beta.0 <2.0.0-beta-");
  assert.deepEqual(new Range("^ v2.0.0-*").range, ">=2.0.0-0 <3.0.0-0");
});

test("A loose wildcard version may have zeros before its numbers", () => {
  assert.deepEqual(new Range("02.0.0-rc.01.*", true).range, ">=2.0.0-rc.1.0 <2.0.0-rc.2");
  assert.throws(() => new Range("02.0.0-rc.01.*"), { name: "TypeError", message: "Invalid comparator: 02.0.0-rc.01." });
  assert.throws(() => new Range("2.0.0beta.*", true), { name: "TypeError", message: "Invalid SemVer Range: 2.0.0beta.*" });
});

test("A wildcard elsewhere in a version does not stand for prereleases", () => {
  assert.throws(() => new Range("2.0-beta.*"), { name: "TypeError", message: "Invalid comparator: 2.0-beta." });
  assert.throws(() => new Range("2.0.0-*.1"), { name: "TypeError", message: "Invalid comparator: 2.0.0-.1" });
  assert.throws(() => new Range("2.0.0-beta.* - 2.0.0"), { name: "TypeError", message: "Invalid comparator: -" });
});

test("The bounds of a wildcard are the same with every prerelease admitted", () => {
  const options = { includePrerelease: true };
  assert.deepEqual(new Range("2.0.0-beta.*", options).range, ">=2.0.0-beta.0 <2.0.0-beta-");
  assert.deepEqual(new Range("^2.0.0-beta.*", options).range, ">=2.0.0-beta.0 <3.0.0-0");
  assert.deepEqual(new Range(">2.0.0-*", options).range, ">=2.0.0");
  assert.deepEqual(new Range(">=2.0.0-beta.*", options).test("2.1.0-alpha.1"), true);
});

test("The functions on ranges read a wildcard", () => {
  const versions = ["2.0.0-alpha.7", "2.0.0-beta.2", "2.0.0-beta.10", "2.0.0-rc.1"];
  assert.deepEqual(maxSatisfying(versions, "2.0.0-beta.*"), "2.0.0-beta.10");
  assert.deepEqual(minVersion("2.0.0-beta.*").version, "2.0.0-beta.0");
  assert.deepEqual(subset("2.0.0-beta.*", "2.0.0-*"), true);
  assert.deepEqual(intersects("2.0.0-beta.*", "2.0.0-rc.*"), false);
  assert.deepEqual(gtr("2.0.0-rc.1", "2.0.0-beta.*"), true);
});
