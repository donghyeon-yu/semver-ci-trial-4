import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";
import { nextInChannel } from "semver/functions/next-in-channel";
import { satisfies } from "semver/functions/satisfies";
import { channelRange } from "semver/ranges/channel-range";
import { newestInChannel } from "semver/ranges/newest-in-channel";

test("The next number follows the highest one that is taken", () => {
  assert.deepEqual(nextInChannel(["2.0.0-beta.1", "2.0.0-beta.7", "2.0.0-beta.3"], "2.0.0-beta.1"), "2.0.0-beta.8");
  assert.deepEqual(nextInChannel(["2.0.0-beta.9", "2.0.0-beta.10"], "2.0.0-beta.9"), "2.0.0-beta.11");
  assert.deepEqual(nextInChannel(["2.0.0-beta.0"], "2.0.0-beta"), "2.0.0-beta.1");
});

test("A version that is not taken is the next itself", () => {
  assert.deepEqual(nextInChannel([], "2.0.0-beta.3"), "2.0.0-beta.3");
  assert.deepEqual(nextInChannel(["2.0.0-beta.1"], "2.0.0-beta.3"), "2.0.0-beta.3");
  assert.deepEqual(nextInChannel([], "2.0.0-beta"), "2.0.0-beta.0");
  assert.deepEqual(nextInChannel(["2.0.0-beta"], "2.0.0-beta"), "2.0.0-beta.0");
});

test("Other channels and other releases take no number", () => {
  const versions = ["2.0.0-rc.9", "2.0.1-beta.8", "2.1.0-beta.7", "2.0.0", "2.0.0-6", "2.0.0-BETA.5", "2.0.0-beta.next.4", "blerg"];
  assert.deepEqual(nextInChannel(versions, "2.0.0-beta.1"), "2.0.0-beta.1");
  assert.deepEqual(nextInChannel(versions, "2.0.0-rc.0"), "2.0.0-rc.10");
});

test("What stands after the number of a version is left out", () => {
  assert.deepEqual(nextInChannel(["2.0.0-alpha.beta.2.hotfix"], "2.0.0-alpha.beta.0"), "2.0.0-alpha.beta.3");
  assert.deepEqual(nextInChannel([new SemVer("2.0.0-beta.4.hotfix+build")], new SemVer("2.0.0-beta.4.1")), "2.0.0-beta.5");
});

test("A number larger than a safe integer goes up by one", () => {
  assert.deepEqual(nextInChannel(["2.0.0-nightly.20261220093015123456"], "2.0.0-nightly.1"), "2.0.0-nightly.20261220093015123457");
  assert.deepEqual(nextInChannel(["2.0.0-nightly.9007199254740991"], "2.0.0-nightly"), "2.0.0-nightly.9007199254740992");
});

test("A version without a channel has no next version", () => {
  assert.deepEqual(nextInChannel(["2.0.0-0"], "2.0.0"), null);
  assert.deepEqual(nextInChannel(["2.0.0-0"], "2.0.0-0"), null);
  assert.deepEqual(nextInChannel([], "blerg"), null);
  assert.deepEqual(nextInChannel(["=2.0.0-beta.1"], "=2.0.0-beta.1", true), "2.0.0-beta.2");
});

test("The next version is the newest of its channel", () => {
  const versions = ["2.0.0-beta.3", "2.0.0-beta.7", "2.0.0-rc.1"];
  const next = nextInChannel(versions, "2.0.0-beta.3");
  assert.deepEqual(next, "2.0.0-beta.8");
  assert.deepEqual(satisfies(next, channelRange("2.0.0-beta.3")), true);
  assert.deepEqual(newestInChannel([...versions, next], "2.0.0-beta.3") === next, true);
});
