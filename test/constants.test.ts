import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_LENGTH, MAX_SAFE_BUILD_LENGTH, MAX_SAFE_COMPONENT_LENGTH, MAX_SAFE_INTEGER, RANGE_OPERATORS, RELEASE_TYPES, SEMVER_SPEC_VERSION, WHITESPACE_CHARACTERS } from "semver/internal/constants";

test("The spec version, the release types and the limits are named", () => {
  assert.deepEqual(SEMVER_SPEC_VERSION, "2.0.0");
  assert.deepEqual(RELEASE_TYPES, ["major", "premajor", "minor", "preminor", "patch", "prepatch", "prerelease"]);
  assert.deepEqual([MAX_LENGTH, MAX_SAFE_INTEGER, MAX_SAFE_COMPONENT_LENGTH, MAX_SAFE_BUILD_LENGTH], [256, 9007199254740991, 16, 250]);
});

test("The whitespace characters are those of the class of whitespace", () => {
  assert.deepEqual(WHITESPACE_CHARACTERS.length, 25);
  assert.deepEqual(WHITESPACE_CHARACTERS.slice(0, 6), ["\t", "\n", "\u000b", "\f", "\r", " "]);
  assert.deepEqual(WHITESPACE_CHARACTERS.slice(-4), ["\u202f", "\u205f", "\u3000", "\ufeff"]);
});

test("The operators of a range are named", () => {
  assert.deepEqual(RANGE_OPERATORS, ["=", "!=", "<", "<=", ">", ">=", "~", "^"]);
  assert.deepEqual(new Set(RANGE_OPERATORS).size, 8);
});
