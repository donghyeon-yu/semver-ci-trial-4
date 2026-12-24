import assert from "node:assert/strict";
import { test } from "node:test";
import { outside } from "semver/ranges/outside";

test("A version above every version of a range is outside it", () => {
  assert.deepEqual(outside("2.0.0", "^1.0.0", ">"), true);
  assert.deepEqual(outside("1.5.0", "^1.0.0", ">"), false);
  assert.deepEqual(outside("3.0.0", ">=1.0.0", ">"), false);
  assert.deepEqual(outside("1.0.0", "<1.0.0", ">"), true);
  assert.deepEqual(outside("2.0.0", "<1.0.0 || >=3.0.0", ">"), false);
});

test("A version below every version of a range is outside it", () => {
  assert.deepEqual(outside("0.9.0", "^1.0.0", "<"), true);
  assert.deepEqual(outside("1.0.0", "^1.0.0", "<"), false);
  assert.deepEqual(outside("0.0.1", "1.x || >=2.0.0", "<"), true);
  assert.throws(() => outside("1.2.3", ">1.5.0", "blerg"), { name: "TypeError", message: "Must provide a hilo val of \"<\" or \">\"" });
});
