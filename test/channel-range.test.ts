import assert from "node:assert/strict";
import { test } from "node:test";
import { Range } from "semver/classes/range";
import { satisfies } from "semver/functions/satisfies";
import { channelRange } from "semver/ranges/channel-range";

test("A prerelease follows its channel to the release", () => {
  assert.deepEqual(channelRange("2.0.0-beta.3"), ">=2.0.0-beta.3 2.0.0-beta.* || 2.0.0");
  assert.deepEqual(
    channelRange("2.0.0-alpha.beta.2.hotfix"),
    ">=2.0.0-alpha.beta.2.hotfix 2.0.0-alpha.beta.* || 2.0.0"
  );
  assert.deepEqual(channelRange("2.0.0-beta"), ">=2.0.0-beta 2.0.0-beta.* || 2.0.0");
  assert.deepEqual(channelRange("2.0.0-beta.3+build.5"), ">=2.0.0-beta.3 2.0.0-beta.* || 2.0.0");
});

test("A release follows the versions that a caret allows", () => {
  assert.deepEqual(channelRange("2.1.0"), "^2.1.0");
  assert.deepEqual(channelRange("0.3.1+build"), "^0.3.1");
  assert.deepEqual(channelRange("v2.1.0"), "^2.1.0");
});

test("A prerelease without a channel follows every prerelease", () => {
  assert.deepEqual(channelRange("2.0.0-5"), ">=2.0.0-5 2.0.0-* || 2.0.0");
  assert.deepEqual(satisfies("2.0.0-rc.1", channelRange("2.0.0-5")), true);
});

test("The range of a channel admits its later versions and the release", () => {
  const r = new Range(channelRange("2.0.0-beta.3"));
  assert.deepEqual(
    ["2.0.0-beta.3", "2.0.0-beta.10", "2.0.0"].map((version) => r.test(version)),
    [true, true, true]
  );
  assert.deepEqual(
    ["2.0.0-beta.2", "2.0.0-alpha.9", "2.0.0-nightly.5", "2.0.0-rc.1", "2.0.1", "2.0.1-beta.4"].map((version) =>
      r.test(version)
    ),
    [false, false, false, false, false, false]
  );
});

test("A channel without a number is followed from its first number", () => {
  const r = new Range(channelRange("2.0.0-beta"));
  assert.deepEqual(r.test("2.0.0-beta"), false);
  assert.deepEqual(r.test("2.0.0-beta.0"), true);
  assert.deepEqual(r.test("2.0.0"), true);
});

test("A version that cannot be read has no range to follow", () => {
  assert.deepEqual(channelRange("blerg"), null);
  assert.deepEqual(channelRange("=2.0.0-beta.3"), null);
  assert.deepEqual(channelRange("=2.0.0-beta.3", true), ">=2.0.0-beta.3 2.0.0-beta.* || 2.0.0");
});
