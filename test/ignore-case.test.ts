import assert from "node:assert/strict";
import { test } from "node:test";
import { Comparator } from "semver/classes/comparator";
import { Range } from "semver/classes/range";
import { SemVer } from "semver/classes/semver";
import { cmp } from "semver/functions/cmp";
import { compare } from "semver/functions/compare";
import { compareBuild } from "semver/functions/compare-build";
import { compareIgnoreCase } from "semver/functions/compare-ignore-case";
import { eq } from "semver/functions/eq";
import { gt } from "semver/functions/gt";
import { inc } from "semver/functions/inc";
import { neq } from "semver/functions/neq";
import { satisfies } from "semver/functions/satisfies";
import { sort } from "semver/functions/sort";
import { valid } from "semver/functions/valid";
import { gtr } from "semver/ranges/gtr";
import { intersects } from "semver/ranges/intersects";
import { ltr } from "semver/ranges/ltr";
import { maxSatisfying } from "semver/ranges/max-satisfying";
import { minSatisfying } from "semver/ranges/min-satisfying";
import { minVersion } from "semver/ranges/min-version";
import { subset } from "semver/ranges/subset";

const options = { ignoreCase: true };

test("Prereleases that differ in case only are equal", () => {
  assert.equal(compare("1.0.0-RC.1", "1.0.0-rc.1", options), 0);
  assert.equal(compare("1.0.0-RC.1", "1.0.0-rc.1"), -1);
  assert.equal(new SemVer("1.0.0-RC.1", options).comparePre("9.9.9-rc.1"), 0);
  assert.equal(compare("1.0.0-Alpha", "1.0.0-alpha.1", options), -1);
});

test("Letters are ordered as small letters", () => {
  assert.equal(compare("1.0.0-RC", "1.0.0-beta", options), 1);
  assert.equal(compare("1.0.0-RC", "1.0.0-beta"), -1);
  assert.equal(compare("1.0.0-beta.2", "1.0.0-BETA.10", options), -1);
  assert.equal(compare("1.0.0-9", "1.0.0-A", options), -1);
});

test("Build metadata is compared without its case", () => {
  assert.equal(compareBuild("1.0.0+ABC", "1.0.0+abc", options), 0);
  assert.equal(compareBuild("1.0.0+B", "1.0.0+a", options), 1);
  assert.equal(compareBuild("1.0.0+B", "1.0.0+a"), -1);
  assert.equal(new SemVer("1.0.0+Sha.2", options).compareBuild("1.0.0+sha.1"), 1);
});

test("Relations hold between versions in two cases", () => {
  assert.equal(eq("1.0.0-RC", "1.0.0-rc", options), true);
  assert.equal(neq("1.0.0-RC", "1.0.0-rc", options), false);
  assert.equal(gt("1.0.0-RC", "1.0.0-beta", options), true);
  assert.equal(cmp("1.0.0-RC", "<=", "1.0.0-rc", options), true);
  assert.equal(cmp("1.0.0-RC", "===", "1.0.0-rc", options), false);
});

test("A text keeps the case it was written in", () => {
  assert.equal(valid("1.0.0-RC.1", options), "1.0.0-RC.1");
  assert.equal(new Comparator(">=1.0.0-RC.1", options).value, ">=1.0.0-RC.1");
  assert.equal(new Range("^1.0.0-RC.1", options).range, ">=1.0.0-RC.1 <2.0.0-0");
});

test("A comparator tests a version in another case", () => {
  assert.equal(new Comparator("=1.0.0-RC.1", options).test("1.0.0-rc.1"), true);
  assert.equal(new Comparator("=1.0.0-RC.1").test("1.0.0-rc.1"), false);
  assert.equal(new Comparator(">1.0.0-RC.1", options).test("1.0.0-rc.1"), false);
  assert.equal(new Comparator("<1.0.0-rc", options).test("1.0.0-BETA"), true);
});

test("A range admits a version in another case", () => {
  assert.equal(satisfies("1.0.0-BETA.2", ">=1.0.0-beta.1 <1.0.0", options), true);
  assert.equal(satisfies("1.0.0-BETA.2", ">=1.0.0-beta.1 <1.0.0"), false);
  assert.equal(satisfies("1.0.0-rc.1", "1.0.0-RC.1", options), true);
  assert.equal(satisfies("1.0.0-Alpha", "^1.0.0-beta", options), false);
  assert.equal(satisfies("1.0.0-rc", ">=1.0.0-beta !=1.0.0-RC", options), false);
  assert.equal(new Range(">=1.0.0-beta !=1.0.0-RC", options).range, ">=1.0.0-beta <1.0.0-RC||>1.0.0-RC");
  assert.equal(new Range("<=1.0.0-rc !=1.0.0-RC", options).range, "<1.0.0-RC");
});

test("The highest and the lowest version are found in any case", () => {
  const versions = ["1.0.0-RC.1", "1.0.0-beta.2", "1.0.0-rc.1"];
  assert.equal(maxSatisfying(versions, ">=1.0.0-alpha", options), "1.0.0-RC.1");
  assert.equal(minSatisfying(versions, ">=1.0.0-alpha", options), "1.0.0-beta.2");
  assert.equal(maxSatisfying(["1.0.0-RC.2", "1.0.0-beta.2"], ">=1.0.0-alpha"), "1.0.0-beta.2");
});

test("A list is sorted without regard to case", () => {
  const list = ["1.0.0-RC.1", "1.0.0-beta.2", "1.0.0-Alpha"];
  assert.deepEqual([...list].sort(compareIgnoreCase), ["1.0.0-Alpha", "1.0.0-beta.2", "1.0.0-RC.1"]);
  assert.deepEqual(sort([...list], options), ["1.0.0-Alpha", "1.0.0-beta.2", "1.0.0-RC.1"]);
  assert.equal(compareIgnoreCase("1.0.0-RC", "1.0.0-rc"), 0);
  assert.throws(() => compareIgnoreCase("=1.0.0", "1.0.0"), { name: "TypeError", message: "Invalid Version: =1.0.0" });
});

test("An increment goes on with an identifier in another case", () => {
  assert.equal(inc("1.0.0-RC.1", "prerelease", options, "rc"), "1.0.0-RC.2");
  assert.equal(inc("1.0.0-RC.1", "prerelease", "rc"), "1.0.0-rc.0");
  assert.equal(inc("1.0.0-Alpha.Beta.1", "prerelease", options, "alpha.beta"), "1.0.0-Alpha.Beta.2");
  assert.equal(inc("1.0.0-RC.1", "prerelease", options, "beta"), "1.0.0-beta.0");
  assert.equal(inc("1.0.0-RC.x.1", "prerelease", options, "rc"), "1.0.0-RC.0");
});

test("An identifier that is there in another case exists already", () => {
  assert.throws(() => new SemVer("1.0.0-DEV", options).inc("prerelease", "dev", false), {
    name: "Error",
    message: "invalid increment argument: identifier already exists",
  });
  assert.equal(new SemVer("1.0.0-DEV").inc("prerelease", "dev", false).version, "1.0.0-dev");
});

test("The lowest version of a range is found in any case", () => {
  assert.equal(minVersion(">=1.0.0-beta >=1.0.0-RC", options).version, "1.0.0-RC");
  assert.equal(minVersion(">=1.0.0-beta >=1.0.0-RC").version, "1.0.0-beta");
  assert.equal(minVersion("1.0.0-RC || 1.0.0-beta", options).version, "1.0.0-beta");
  assert.equal(minVersion("1.0.0-RC || 1.0.0-beta").version, "1.0.0-RC");
});

test("A version in another case is not outside a range", () => {
  assert.equal(gtr("1.0.0-rc", "1.0.0-RC", options), false);
  assert.equal(gtr("1.0.0-rc", "1.0.0-RC"), true);
  assert.equal(ltr("1.0.0-beta", "1.0.0-RC", options), true);
  assert.equal(ltr("1.0.0-beta", "1.0.0-RC"), false);
});

test("Ranges that differ in case only meet", () => {
  assert.equal(intersects("<=1.0.0-RC", ">=1.0.0-rc", options), true);
  assert.equal(intersects("<=1.0.0-RC", ">=1.0.0-rc"), false);
  assert.equal(subset("1.0.0-RC", ">=1.0.0-rc", options), true);
  assert.equal(subset("1.0.0-RC", ">=1.0.0-rc"), false);
  assert.equal(subset("1.0.0-RC 1.0.0-rc", "2.0.0", options), false);
});
