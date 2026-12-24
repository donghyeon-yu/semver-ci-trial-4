import assert from "node:assert/strict";
import { test } from "node:test";
import { Comparator } from "semver/classes/comparator";

test("A comparator holds an operator and a version", () => {
  const c = new Comparator(">= v1.2.3");
  assert.deepEqual([c.operator, c.semver.version, c.value, String(c)], [">=", "1.2.3", ">=1.2.3", ">=1.2.3"]);
  assert.deepEqual(new Comparator("=1.2.3").value, "1.2.3");
  assert.deepEqual(new Comparator(c) === c, true);
  assert.deepEqual(new Comparator(c, true) === c, false);
});

test("An empty comparator is any version and a wrong one throws", () => {
  assert.deepEqual(new Comparator("").semver === Comparator.ANY, true);
  assert.deepEqual(new Comparator("").value, "");
  assert.deepEqual(typeof Comparator.ANY, "symbol");
  assert.throws(() => new Comparator("foo bar baz"), { name: "TypeError", message: "Invalid comparator: foo bar baz" });
  assert.throws(() => new Comparator(">=01.2.3"), { name: "TypeError", message: "Invalid comparator: >=01.2.3" });
  assert.deepEqual(new Comparator(">=01.2.3", true).value, ">=1.2.3");
});
