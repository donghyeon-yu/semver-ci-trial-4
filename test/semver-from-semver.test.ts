import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";

test("A SemVer with the same flags is returned as it is", () => {
  const v = new SemVer("1.2.3-beta+build", { loose: true, includePrerelease: true });
  assert.deepEqual(new SemVer(v, { loose: true, includePrerelease: true }) === v, true);
  assert.deepEqual(new SemVer(v) === v, false);
  assert.deepEqual(new SemVer(v).raw, "1.2.3-beta");
  assert.deepEqual(new SemVer(v, true).includePrerelease, false);
});
