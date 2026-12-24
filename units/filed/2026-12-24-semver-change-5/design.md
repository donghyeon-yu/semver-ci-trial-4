# Design

- `parseComparator` of `src/classes/range.ts` rewrites a wildcard after the build metadata is removed and before the carets, the tildes and the x-ranges. What it writes are comparators that the later rewritings read already, so none of them changes.
- The wildcard becomes bounds and not a new kind of comparator, so `test`, `subset`, `intersects` and the other functions on ranges need no change.
- The upper bound of `beta.*` is `beta-`: `-` is the lowest character that an identifier may hold, so no identifier lies between `beta` and `beta-`. `rc.0` as a bound would let `nightly` in.
- An identifier of digits is raised as a `BigInt`, because a number above `Number.MAX_SAFE_INTEGER` would lose digits or be written with an exponent.
- The two expressions stand after the others in `src/internal/re.ts`, so the numbers of the others stay.
