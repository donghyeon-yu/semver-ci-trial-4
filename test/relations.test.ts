import assert from "node:assert/strict";
import { test } from "node:test";
import { eq } from "semver/functions/eq";
import { gt } from "semver/functions/gt";
import { gte } from "semver/functions/gte";
import { lt } from "semver/functions/lt";
import { lte } from "semver/functions/lte";
import { neq } from "semver/functions/neq";

test("Relations follow precedence", () => {
  assert.deepEqual(gt("1.2.4", "1.2.3"), true);
  assert.deepEqual(gte("1.2.3", "1.2.3+build"), true);
  assert.deepEqual(lt("1.2.3-beta", "1.2.3"), true);
  assert.deepEqual(lte("1.2.3", "1.2.2"), false);
  assert.deepEqual(eq("1.2.3", "1.2.3+build"), true);
  assert.deepEqual(neq("1.2.3", "1.2.4"), true);
});

test("Relations read loose versions", () => {
  assert.deepEqual(eq("=1.2.3", "1.2.3", true), true);
  assert.deepEqual(gt("01.2.4", "1.2.3", { loose: true }), true);
  assert.throws(() => lt("=1.2.3", "1.2.4"), { name: "TypeError", message: "Invalid Version: =1.2.3" });
});
