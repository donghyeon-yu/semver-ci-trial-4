import assert from "node:assert/strict";
import { test } from "node:test";
import { Comparator } from "semver/classes/comparator";
import { Range } from "semver/classes/range";
import { SemVer } from "semver/classes/semver";
import { clean } from "semver/functions/clean";
import { compare } from "semver/functions/compare";
import { eq } from "semver/functions/eq";
import { inc } from "semver/functions/inc";
import { satisfies } from "semver/functions/satisfies";
import { truncate } from "semver/functions/truncate";
import { valid } from "semver/functions/valid";
import { excludeAffected } from "semver/ranges/exclude-affected";
import { gtr } from "semver/ranges/gtr";
import { intersects } from "semver/ranges/intersects";
import { ltr } from "semver/ranges/ltr";
import { maxSatisfying } from "semver/ranges/max-satisfying";
import { minSatisfying } from "semver/ranges/min-satisfying";
import { minVersion } from "semver/ranges/min-version";
import { subset } from "semver/ranges/subset";

const options = { includeBuild: true };

test("A version keeps its build metadata in its text", () => {
  assert.deepEqual(new SemVer("1.4.0-rc.1+7.a", options).version, "1.4.0-rc.1+7.a");
  assert.deepEqual(new SemVer("1.4.0+7", options).includeBuild, true);
  assert.deepEqual(valid("v1.4.0+7", options), "1.4.0+7");
  assert.deepEqual(clean(" =1.4.0+7 ", options), "1.4.0+7");
  assert.deepEqual(valid("1.4.0", options), "1.4.0");
});

test("Versions that differ in build metadata only are ordered by it", () => {
  assert.deepEqual(compare("1.4.0+7", "1.4.0+12", options), -1);
  assert.deepEqual(compare("1.4.0", "1.4.0+1", options), -1);
  assert.deepEqual(compare("1.4.1", "1.4.0+9", options), 1);
  assert.deepEqual(compare("1.4.0-rc+2", "1.4.0-rc+1", options), 1);
  assert.deepEqual(eq("1.4.0+7", "1.4.0+8", options), false);
  assert.deepEqual(eq("1.4.0+7", "1.4.0+8"), true);
  assert.deepEqual(new SemVer("1.4.0", options).compare(new SemVer("1.4.0+7")), -1);
  assert.deepEqual(eq("1.4.0+A", "1.4.0+a", { includeBuild: true, ignoreCase: true }), true);
  assert.deepEqual(eq("1.4.0+A", "1.4.0+b", { includeBuild: true, ignoreCase: true }), false);
});

test("An increment and a truncation drop the build metadata", () => {
  assert.deepEqual(inc("1.4.0+7", "patch", options), "1.4.1");
  assert.deepEqual(inc("1.4.0+7", "prerelease", options, "rc"), "1.4.1-rc.0");
  assert.deepEqual(new SemVer("1.4.0+7", options).inc("minor").raw, "1.5.0");
  assert.deepEqual(truncate("1.4.2+7", "minor", options), "1.4.0");
  assert.deepEqual(truncate("1.4.2+7", "prerelease", options), "1.4.2+7");
});

test("A comparator names one build", () => {
  const c = new Comparator(">=1.4.0+7", { includeBuild: true });
  assert.deepEqual(c.value, ">=1.4.0+7");
  assert.deepEqual(c.test("1.4.0+6"), false);
  assert.deepEqual(c.test("1.4.0+8"), true);
  assert.deepEqual(c.test("1.4.0"), false);
  assert.deepEqual(c.test("1.4.1"), true);
  assert.deepEqual(new Comparator("=1.4.0+7").value, "1.4.0");
});

test("A range admits builds by their order", () => {
  const r = new Range("1.4.0+7", options);
  assert.deepEqual(r.range, "1.4.0+7");
  assert.deepEqual(r.test("1.4.0+7"), true);
  assert.deepEqual(r.test("1.4.0+8"), false);
  assert.deepEqual(satisfies("1.4.0+8", "1.4.0+7"), true);
  assert.deepEqual(satisfies("1.4.0+7", "1.4.0", options), false);
  assert.deepEqual(satisfies("1.4.0+7", "^1.4.0", options), true);
  assert.deepEqual(satisfies("1.4.0+7", "<=1.4.0", options), false);
  assert.deepEqual(satisfies(new SemVer("1.4.0+6"), ">= 1.4.0+7 <2", options), false);
  assert.deepEqual(new Range("^1.4.0+5 !=1.4.0+7", options).range, ">=1.4.0+5 <1.4.0+7||>1.4.0+7 <2.0.0-0");
  assert.deepEqual(new Range("1.4.0+7 !=1.4.0+7 || 1.4.0+8 !=1.4.0+7", options).range, "1.4.0+8");
  assert.deepEqual(satisfies("1.4.0+a", "^1.0.0 !=1.4.0+A", { includeBuild: true, ignoreCase: true }), false);
  assert.deepEqual(satisfies("1.4.0+a", "^1.0.0 !=1.4.0+A", options), true);
  assert.deepEqual(new Range("!=1.4+7", options).range, "<1.4.0-0||>=1.5.0");
  assert.deepEqual(new Range("!=1.4.x+7", options).range, "<1.4.0-0||>=1.5.0");
  assert.deepEqual(new Range(">= 1.4.0+7, < 1.5.0+2", options).range, ">=1.4.0+7 <1.5.0+2");
  assert.deepEqual(excludeAffected(["1.4.0+7", "1.4.0+8"], "^1.4.0", "1.4.0+7", options), "^1.4.0 !=1.4.0+7");
});

test("A caret and a tilde start at a build", () => {
  assert.deepEqual(new Range("^1.4.0+7", options).range, ">=1.4.0+7 <2.0.0-0");
  assert.deepEqual(new Range("~1.4.0-rc.1+7", options).range, ">=1.4.0-rc.1+7 <1.5.0-0");
  assert.deepEqual(new Range("^0.0.3+7", options).range, ">=0.0.3+7 <0.0.4-0");
  assert.deepEqual(new Range("1.4.x+7", options).range, ">=1.4.0 <1.5.0-0");
  assert.deepEqual(new Range(">= 1.4+7 || ~2+7 || 3+7 - 4.1+7", options).range, ">=1.4.0||>=2.0.0 <3.0.0-0||>=3.0.0 <4.2.0-0");
  assert.deepEqual(new Range("^1.4.0-v1+7", options).range, ">=1.4.0-v1+7 <2.0.0-0");
});

test("A hyphen range starts and ends at a build", () => {
  assert.deepEqual(new Range("1.4.0+7 - 1.5.0+2", options).range, ">=1.4.0+7 <=1.5.0+2");
  assert.deepEqual(new Range("1.4.0 - 1.5.0-rc+2", options).range, ">=1.4.0 <=1.5.0-rc+2");
  assert.deepEqual(new Range("1.4.0+7 - 1.5.0+2", { includeBuild: true, includePrerelease: true }).range, ">=1.4.0+7 <=1.5.0+2");
  assert.deepEqual(new Range("1.4.0+7 - 1.5.0+2").range, ">=1.4.0 <=1.5.0");
});

test("The highest and the lowest build are found", () => {
  const versions = ["1.4.0+7", "1.4.0+12", "1.4.0"];
  assert.deepEqual(maxSatisfying(versions, "1.4.x", options), "1.4.0+12");
  assert.deepEqual(minSatisfying(versions, "1.4.x", options), "1.4.0");
  assert.deepEqual(maxSatisfying(versions, "<1.4.0+12", options), "1.4.0+7");
  assert.deepEqual(maxSatisfying(versions, "1.4.x"), "1.4.0+7");
});

test("The lowest version above a build is found", () => {
  assert.deepEqual(minVersion(">=1.4.0+7", options).version, "1.4.0+7");
  assert.deepEqual(minVersion(">1.4.0+7", options).version, "1.4.0+7.0");
  assert.deepEqual(minVersion(">1.4.0", options).version, "1.4.0+0");
  assert.deepEqual(minVersion(">1.4.0-rc", options).version, "1.4.0-rc+0");
  assert.deepEqual(minVersion(">1.4.0+7").version, "1.4.1");
  assert.deepEqual(minVersion("1.4.0+8 || 1.4.0+7", options).version, "1.4.0+7");
  assert.deepEqual(minVersion(">=1.4.0+7 >=1.4.0+8", options).version, "1.4.0+8");
});

test("Ranges of builds are compared with a version and with each other", () => {
  assert.deepEqual(gtr("1.4.0+8", "1.4.0+7", options), true);
  assert.deepEqual(gtr("1.4.0+8", "1.4.0+7"), false);
  assert.deepEqual(ltr("1.4.0+6", ">=1.4.0+7", options), true);
  assert.deepEqual(subset(">=1.4.0+7", ">=1.4.0+5", options), true);
  assert.deepEqual(subset(">=1.4.0+5", ">=1.4.0+7", options), false);
  assert.deepEqual(intersects("1.4.0+7", ">=1.4.0+8", options), false);
});
