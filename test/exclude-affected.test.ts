import assert from "node:assert/strict";
import { test } from "node:test";
import { Range } from "semver/classes/range";
import { SemVer } from "semver/classes/semver";
import { excludeAffected } from "semver/ranges/exclude-affected";
import { maxSatisfying } from "semver/ranges/max-satisfying";

test("The affected published versions are written as exclusions", () => {
  const versions = ["1.1.0", "1.2.0", "1.2.4", "1.2.5"];
  assert.deepEqual(excludeAffected(versions, "^1.0.0", ">= 1.2.0, < 1.2.5"), "^1.0.0 !=1.2.0 !=1.2.4");
  assert.deepEqual(excludeAffected(versions, "^1.0.0 <1.5.0", "= 1.2.0"), "^1.0.0 <1.5.0 !=1.2.0");
});

test("The range that is returned admits the other versions only", () => {
  const versions = ["1.1.0", "1.2.0", "1.2.4", "1.2.5"];
  const r = new Range(excludeAffected(versions, "^1.0.0", ">= 1.2.0, < 1.2.5"));
  assert.deepEqual(versions.map((version) => r.test(version)), [true, false, false, true]);
  assert.deepEqual(maxSatisfying(["1.2.0", "1.2.4"], r), null);
});

test("A range that admits no affected version stays as it was written", () => {
  assert.deepEqual(excludeAffected(["1.1.0", "1.2.0"], "~1.1||  ^2.x", ">= 1.2.0, < 1.2.5"), "~1.1|| ^2.x");
  assert.deepEqual(excludeAffected([], "^1.0.0", "*"), "^1.0.0");
  assert.deepEqual(excludeAffected(["1.2.0"], ">=1.0.0,<1.2.0", "1.2.0"), ">=1.0.0,<1.2.0");
});

test("Each part of a range leaves out the versions that it admits", () => {
  const versions = ["1.2.0", "2.0.0", "2.0.1", "3.0.0"];
  assert.deepEqual(excludeAffected(versions, "^1.0.0 || ^2.0.0 || ^3.0.0", "1.2.0 || ~2.0.0"), "^1.0.0 !=1.2.0 || ^2.0.0 !=2.0.0 !=2.0.1 || ^3.0.0");
  assert.deepEqual(excludeAffected(versions, "^1.0.0||>=1.0.0 <2.0.1", "<2.0.1"), "^1.0.0 !=1.2.0||>=1.0.0 <2.0.1 !=1.2.0 !=2.0.0");
});

test("Affected versions are written in their order and once", () => {
  assert.deepEqual(excludeAffected(["1.2.10", "v1.2.9", "blerg", "1.2.9+build", "1.2.0"], "1.x", ">=1.2.0"), "1.x !=1.2.0 !=1.2.9 !=1.2.10");
  assert.deepEqual(excludeAffected([new SemVer("1.2.10"), "1.2.9"], new Range("1.x"), new Range(">=1.2.0")), "1.x !=1.2.9 !=1.2.10");
});

test("Affected versions are left out of a range of any version", () => {
  assert.deepEqual(excludeAffected(["1.2.0", "1.2.1"], "*", "~1.2.0"), "* !=1.2.0 !=1.2.1");
  assert.deepEqual(excludeAffected(["1.2.0", "1.2.1"], "", "~1.2.0"), "!=1.2.0 !=1.2.1");
  assert.deepEqual(excludeAffected(["1.2.0"], "|| 1.x", "1.2.0"), "!=1.2.0|| 1.x !=1.2.0");
});

test("An affected prerelease is left out where both ranges admit it", () => {
  const versions = ["2.0.0-beta.1", "2.0.0-beta.3", "2.0.0"];
  assert.deepEqual(excludeAffected(versions, ">=2.0.0-beta.1", "<2.0.0-beta.3"), ">=2.0.0-beta.1 !=2.0.0-beta.1");
  assert.deepEqual(excludeAffected(versions, "^2.0.0", "<2.0.0-beta.3"), "^2.0.0");
  assert.deepEqual(excludeAffected(versions, "^2.0.0-0", "<2.0.0", { includePrerelease: true }), "^2.0.0-0 !=2.0.0-beta.1 !=2.0.0-beta.3");
});

test("A range that cannot be read throws", () => {
  assert.throws(() => excludeAffected(["1.2.0"], "blerg", "1.2.0"), { name: "TypeError", message: "Invalid comparator: blerg" });
  assert.throws(() => excludeAffected(["1.2.0"], "^1.0.0", "blerg"), { name: "TypeError", message: "Invalid comparator: blerg" });
  assert.deepEqual(excludeAffected(["=1.2.0"], "^1.0.0", "1.2.0", true), "^1.0.0 !=1.2.0");
});
