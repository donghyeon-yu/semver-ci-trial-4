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

test("A SemVer is read again when the flag for the case differs", () => {
  const v = new SemVer("1.2.3-RC");
  const w = new SemVer(v, { ignoreCase: true });
  assert.equal(w === v, false);
  assert.deepEqual([v.ignoreCase, w.ignoreCase], [false, true]);
  assert.equal(new SemVer(w, { ignoreCase: true }) === w, true);
  assert.equal(w.compare("1.2.3-rc"), 0);
  assert.equal(new SemVer(w).compare("1.2.3-rc"), -1);
});

test("A SemVer is read again when the flag for build metadata differs", () => {
  const v = new SemVer("1.2.3+7");
  const w = new SemVer(v, { includeBuild: true });
  assert.deepEqual(w === v, false);
  assert.deepEqual(w.version, "1.2.3+7");
  assert.deepEqual(new SemVer(w, { includeBuild: true }) === w, true);
  assert.deepEqual(new SemVer(w, { includeBuild: true, loose: true }).version, "1.2.3+7");
  assert.deepEqual(new SemVer(w).version, "1.2.3");
});
