import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";

test("A loose version is read by the value of its numbers", () => {
  assert.deepEqual(new SemVer("=v 01.02.03-beta.01", true).version, "1.2.3-beta.1");
  assert.deepEqual(new SemVer("1.2.3foo", { loose: true }).prerelease, ["foo"]);
  assert.throws(() => new SemVer("=1.2.3"), { name: "TypeError", message: "Invalid Version: =1.2.3" });
  assert.throws(() => new SemVer("1.2.3foo"), { name: "TypeError", message: "Invalid Version: 1.2.3foo" });
});
