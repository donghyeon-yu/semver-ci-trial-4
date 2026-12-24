import assert from "node:assert/strict";
import { test } from "node:test";
import { parseOptions } from "semver/internal/parse-options";

test("A falsy value gives empty options", () => {
  assert.deepEqual(parseOptions(undefined), {});
  assert.deepEqual(parseOptions(null), {});
  assert.deepEqual(parseOptions(false), {});
  assert.deepEqual(parseOptions(0), {});
  assert.deepEqual(parseOptions(""), {});
});

test("Another value that is not an object means loose", () => {
  const options = { loose: false, rtl: true };
  assert.deepEqual(parseOptions(true), { loose: true });
  assert.deepEqual(parseOptions(1), { loose: true });
  assert.deepEqual(parseOptions("hello"), { loose: true });
  assert.deepEqual(parseOptions(options) === options, true);
  assert.deepEqual(parseOptions(/a/) instanceof RegExp, true);
});
