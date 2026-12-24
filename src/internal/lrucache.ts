export class LRUCache<Key, Value> {
  declare max: number;
  declare map: Map<Key, Value>;

  constructor() {
    this.max = 1000;
    this.map = new Map();
  }

  get(key: Key) {
    const value = this.map.get(key);
    if (value === undefined) {
      return undefined;
    } else {
      this.map.delete(key);
      this.map.set(key, value);
      return value;
    }
  }

  delete(key: Key) {
    return this.map.delete(key);
  }

  set(key: Key, value: Value | undefined) {
    const deleted = this.delete(key);

    if (!deleted && value !== undefined) {
      if (this.map.size >= this.max) {
        const [firstKey] = this.map.keys();
        this.delete(firstKey);
      }

      this.map.set(key, value);
    }

    return this;
  }
}
