import assert from "node:assert/strict";
import { test } from "node:test";
import { LRUCache } from "semver/internal/lrucache";

test("The entry used first goes when the cache is full", () => {
  const cache = new LRUCache();
  for (let i = 0; i < 1000; i++) cache.set(i, i);
  cache.get(0);
  cache.set(1000, "new");
  assert.deepEqual(cache.get(0), 0);
  assert.deepEqual(cache.get(1), undefined);
  assert.deepEqual(cache.get(1000), "new");
  assert.deepEqual(cache.map.size, 1000);
});

test("Setting a key that is there removes it", () => {
  const cache = new LRUCache();
  cache.set("a", 1);
  cache.set("a", 2);
  cache.set("b", undefined);
  assert.deepEqual(cache.get("a"), undefined);
  assert.deepEqual(cache.map.has("b"), false);
  assert.deepEqual(cache.set("c", 3) === cache, true);
  assert.deepEqual(cache.delete("c"), true);
  assert.deepEqual(cache.delete("c"), false);
});
