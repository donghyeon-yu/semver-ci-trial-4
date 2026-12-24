import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";
import { incrementPrerelease } from "semver/internal/increment-prerelease";

test("A prerelease is added or raised", () => {
  assert.deepEqual(new SemVer("1.2.3").inc("premajor").version, "2.0.0-0");
  assert.deepEqual(new SemVer("1.2.3").inc("preminor").version, "1.3.0-0");
  assert.deepEqual(new SemVer("1.2.3").inc("prepatch").version, "1.2.4-0");
  assert.deepEqual(new SemVer("1.2.3").inc("prerelease").version, "1.2.4-0");
  assert.deepEqual(new SemVer("1.2.4-0").inc("prerelease").version, "1.2.4-1");
  assert.deepEqual(new SemVer("1.2.3-alpha").inc("prerelease").version, "1.2.3-alpha.0");
  assert.deepEqual(new SemVer("1.2.3-alpha.1.beta").inc("prerelease").version, "1.2.3-alpha.2.beta");
});

test("A prerelease is named by an identifier", () => {
  assert.deepEqual(new SemVer("1.2.3").inc("prerelease", "beta").version, "1.2.4-beta.0");
  assert.deepEqual(new SemVer("1.2.4-beta.0").inc("prerelease", "beta").version, "1.2.4-beta.1");
  assert.deepEqual(new SemVer("1.2.4-alpha.3").inc("prerelease", "beta").version, "1.2.4-beta.0");
  assert.deepEqual(new SemVer("1.2.3").inc("premajor", "rc", "1").version, "2.0.0-rc.1");
  assert.deepEqual(new SemVer("1.2.3").inc("prerelease", "dev", false).version, "1.2.4-dev");
});

test("A wrong identifier throws and changes nothing", () => {
  const v = new SemVer("1.0.0");
  assert.throws(() => v.inc("prerelease", "hot/mess"), { name: "Error", message: "invalid identifier: hot/mess" });
  assert.deepEqual(v.version, "1.0.0");
  assert.throws(() => new SemVer("1.2.3").inc("prerelease", "", false), { name: "Error", message: "invalid increment argument: identifier is empty" });
  assert.throws(() => new SemVer("1.2.3-dev").inc("prerelease", "dev", false), { name: "Error", message: "invalid increment argument: identifier already exists" });
});

test("A prerelease starts at its base", () => {
  assert.deepEqual(new SemVer("1.2.3").inc("prerelease", "beta", 42).version, "1.2.4-beta.42");
  assert.deepEqual(new SemVer("1.2.3").inc("premajor", undefined, "7").version, "2.0.0-7");
  assert.deepEqual(new SemVer("1.2.4-alpha.3").inc("prerelease", "beta", "42").version, "1.2.4-beta.42");
  assert.deepEqual(new SemVer("1.2.4-beta").inc("prerelease", undefined, 42).version, "1.2.4-beta.42");
});

test("A number of a prerelease goes up to its base at least", () => {
  assert.deepEqual(new SemVer("1.2.4-beta.3").inc("prerelease", "beta", 42).version, "1.2.4-beta.42");
  assert.deepEqual(new SemVer("1.2.4-beta.41").inc("prerelease", "beta", 42).version, "1.2.4-beta.42");
  assert.deepEqual(new SemVer("1.2.4-beta.50").inc("prerelease", "beta", 42).version, "1.2.4-beta.51");
  assert.deepEqual(new SemVer("1.2.4-3.rc").inc("pre", undefined, "10").version, "1.2.4-10.rc");
});

test("A base that is not a whole number throws and changes nothing", () => {
  const v = new SemVer("1.0.0");
  assert.throws(() => v.inc("premajor", "beta", -1), { name: "Error", message: "invalid identifier base: -1" });
  assert.throws(() => v.inc("prerelease", "beta", 1.5), { name: "Error", message: "invalid identifier base: 1.5" });
  assert.throws(() => v.inc("prerelease", "beta", "one"), { name: "Error", message: "invalid identifier base: one" });
  assert.throws(() => v.inc("prerelease", "beta", 9007199254740991), { name: "Error", message: "invalid identifier base: 9007199254740991" });
  assert.deepEqual(v.version, "1.0.0");
  assert.deepEqual(v.inc("minor", "beta", "one").version, "1.1.0");
});

test("A function of its own raises the prerelease of a version", () => {
  const v = new SemVer("1.2.3-beta.4");
  assert.deepEqual(incrementPrerelease(v), undefined);
  assert.deepEqual(v.prerelease, ["beta", 5]);
  assert.deepEqual([v.version, v.raw], ["1.2.3-beta.4", "1.2.3-beta.4"]);
  assert.deepEqual(v.format(), "1.2.3-beta.5");
});

test("A function of its own names a prerelease", () => {
  const v = new SemVer("1.2.3-beta.4");
  const w = new SemVer("1.2.3");
  incrementPrerelease(v, "rc", "1");
  incrementPrerelease(w, "rc", false);
  assert.deepEqual(v.format(), "1.2.3-rc.1");
  assert.deepEqual(w.format(), "1.2.3-rc");
});

test("The function for prereleases leaves the check of an identifier to an increment", () => {
  const v = new SemVer("1.2.3");
  incrementPrerelease(v, "hot/mess");
  assert.deepEqual(v.prerelease, ["hot/mess", 0]);
  assert.throws(() => incrementPrerelease(new SemVer("1.2.3-dev"), "dev", false), { name: "Error", message: "invalid increment argument: identifier already exists" });
});

test("The function for prereleases reads the base itself", () => {
  const v = new SemVer("1.2.3-beta.4");
  assert.throws(() => incrementPrerelease(v, "beta", "one"), { name: "Error", message: "invalid identifier base: one" });
  assert.deepEqual(v.prerelease, ["beta", 4]);
  assert.deepEqual(incrementPrerelease(v, "beta", 42), undefined);
  assert.deepEqual(v.prerelease, ["beta", 42]);
});
