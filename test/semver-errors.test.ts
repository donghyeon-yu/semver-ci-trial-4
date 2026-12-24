import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";

test("A text not in the form of a version throws", () => {
  assert.throws(() => new SemVer("1.2.3.4"), { name: "TypeError", message: "Invalid Version: 1.2.3.4" });
  assert.throws(() => new SemVer("01.2.3"), { name: "TypeError", message: "Invalid Version: 01.2.3" });
  assert.throws(() => new SemVer("1.2"), { name: "TypeError", message: "Invalid Version: 1.2" });
  assert.throws(() => new SemVer(" 1.2.3 x"), { name: "TypeError", message: "Invalid Version:  1.2.3 x" });
});

test("A value that is not a text, a long text and a large number throw", () => {
  assert.throws(() => new SemVer(1.2), { name: "TypeError", message: "Invalid version. Must be a string. Got type \"number\"." });
  assert.throws(() => new SemVer(null), { name: "TypeError", message: "Invalid version. Must be a string. Got type \"object\"." });
  assert.throws(() => new SemVer("1".repeat(254) + ".0.0"), { name: "TypeError", message: "version is longer than 256 characters" });
  assert.throws(() => new SemVer("9007199254740992.0.0"), { name: "TypeError", message: "Invalid major version" });
  assert.throws(() => new SemVer("0.0.9007199254740992"), { name: "TypeError", message: "Invalid patch version" });
});
