import assert from "node:assert/strict";
import { test } from "node:test";
import { SemVer } from "semver/classes/semver";
import { newestInChannel } from "semver/ranges/newest-in-channel";

test("The highest prerelease of the channel is found", () => {
  const versions = ["2.0.0-beta.2", "2.0.0-beta.10", "2.0.0-beta.9", "2.0.0-rc.1", "2.1.0-beta.1"];
  assert.deepEqual(newestInChannel(versions, "2.0.0-beta.3"), "2.0.0-beta.10");
  assert.deepEqual(newestInChannel(versions, "2.0.0-rc.0"), "2.0.0-rc.1");
  assert.deepEqual(newestInChannel(versions, "2.1.0-beta.0"), "2.1.0-beta.1");
});

test("The release is newer than each prerelease of its channel", () => {
  assert.deepEqual(newestInChannel(["2.0.0-beta.10", "2.0.0", "2.0.1"], "2.0.0-beta.3"), "2.0.0");
  assert.deepEqual(newestInChannel(["2.0.0", "2.0.1", "2.4.0", "2.5.0-beta.1", "3.0.0"], "2.0.0"), "2.4.0");
});

test("Nothing newer in a channel gives null", () => {
  assert.deepEqual(newestInChannel(["2.0.0-beta.1", "2.0.0-rc.1"], "2.0.0-beta.3"), null);
  assert.deepEqual(newestInChannel([], "2.0.0"), null);
  assert.deepEqual(newestInChannel(["2.0.0"], "blerg"), null);
});

test("The newest version stands as the list has it", () => {
  assert.deepEqual(newestInChannel(["v2.0.0-beta.4", "blerg"], "2.0.0-beta.3"), "v2.0.0-beta.4");
  assert.deepEqual(newestInChannel([new SemVer("2.0.0-beta.4")], "2.0.0-beta.3").raw, "2.0.0-beta.4");
  assert.deepEqual(newestInChannel(["=2.0.0-beta.4"], "2.0.0-beta.3", { loose: true }), "=2.0.0-beta.4");
});
