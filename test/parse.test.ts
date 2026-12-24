import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";
import { parse } from "semver/functions/parse";

test("A version is parsed", () => {
  const v = new SemVer("1.2.3");
  assert.deepEqual(parse("1.2.3").version, "1.2.3");
  assert.deepEqual(parse("=1.2.3", true).version, "1.2.3");
  assert.deepEqual(parse(" v1.2.3 ").raw, " v1.2.3 ");
  assert.deepEqual(parse(v, { loose: true }) === v, true);
});

test("A text that is not a version gives null or throws", () => {
  assert.deepEqual(parse("1.2.3.4"), null);
  assert.deepEqual(parse(/1.2.3/), null);
  assert.deepEqual(parse(null), null);
  assert.throws(() => parse("bad", null, true), { name: "TypeError", message: "Invalid Version: bad" });
  assert.throws(() => parse([], null, true), { name: "TypeError", message: "Invalid version. Must be a string. Got type \"object\"." });
});
