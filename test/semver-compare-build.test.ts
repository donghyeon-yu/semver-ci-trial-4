import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";

test("Build identifiers are compared one by one", () => {
  const v = new SemVer("1.0.0+0");
  assert.deepEqual(new SemVer("1.0.0").compareBuild(v), -1);
  assert.deepEqual(v.compareBuild("1.0.0+0.0"), -1);
  assert.deepEqual(v.compareBuild("1.0.0+1"), -1);
  assert.deepEqual(new SemVer("1.0.0+1.0").compareBuild("1.0.0+1"), 1);
  assert.deepEqual(new SemVer("2.0.0+a").compareBuild("1.0.0+b"), -1);
  assert.deepEqual(v.compareBuild("1.0.0+0"), 0);
});
