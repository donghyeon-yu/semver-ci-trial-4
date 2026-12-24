import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";
import { channel } from "semver/functions/channel";

test("A channel is named by what stands before the first number", () => {
  assert.deepEqual(channel("2.0.0-beta.3"), "beta");
  assert.deepEqual(channel("2.0.0-beta"), "beta");
  assert.deepEqual(channel("2.0.0-beta.3.hotfix"), "beta");
  assert.deepEqual(channel("2.0.0-alpha.beta.2"), "alpha.beta");
  assert.deepEqual(channel("2.0.0-beta3.1"), "beta3");
});

test("A version without a name in its prerelease has no channel", () => {
  assert.deepEqual(channel("2.0.0"), null);
  assert.deepEqual(channel("2.0.0-0"), null);
  assert.deepEqual(channel("2.0.0-3.beta"), null);
  assert.deepEqual(channel("blerg"), null);
});

test("A timestamp longer than a safe integer ends the name of a channel", () => {
  assert.deepEqual(channel("2.0.0-nightly.20261220093015123456"), "nightly");
  assert.deepEqual(channel("2.0.0-20261220093015123456.nightly"), null);
});

test("A channel is read from a SemVer or with the options", () => {
  assert.deepEqual(channel(new SemVer("2.0.0-beta.3")), "beta");
  assert.deepEqual(channel("=2.0.0-beta.3"), null);
  assert.deepEqual(channel("=2.0.0-beta.3", { loose: true }), "beta");
});
