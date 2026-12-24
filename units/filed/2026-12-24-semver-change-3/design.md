# Design

- `Range.parsePart` takes each `!=` with its partial version out of a part, reads the rest with `parseRange`, and splits each set at each version that is left out. `parseRange` and its cache stay as they are, and a part without `!=` still gives the array that the cache holds.
- An exclusion becomes the comparators of `<` and of `>` with its partial version, and not a comparator `!=`. `subset`, `minVersion`, `outside` and `intersects` read lower and upper bounds, so they follow an exclusion without a change. A comparator `!=` would need a case in each of them.
- `tightenSet` keeps one comparator without an operator, or one lower and one upper bound, and drops a set that no version meets. So the sets of a part are apart from each other, and their number grows by at most one with each exclusion.
- A partial version with an x part before a part that is not an x, such as `!=x.1`, names no version. It stays in the rest, so strict mode throws `Invalid comparator: !=x.1` and loose mode leaves it out, as both do for `x.1`.
- The two new tokens come last, so that the numbers of the others stay.
