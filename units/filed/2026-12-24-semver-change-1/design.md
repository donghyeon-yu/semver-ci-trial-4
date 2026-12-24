# Design

- `SemVer` holds the flag `includeBuild`. `format` writes the build metadata into `version` with it, so `valid`, `clean`, `inc` and the `value` of a comparator follow without a change of their own. `compare` goes on to `compareBuild` with it.
- A `SemVer` that was read without the flag still has its build identifiers, so reading it again with the flag takes them from there.
- `Comparator` hands `loose` and `includeBuild` to its version, and not `includePrerelease`, which it did not hand over before.
- `Range` keeps the build metadata of its text with the flag, except that of a partial version with a missing part, such as `1.4+7`. The expression of an x-range does not read build metadata there, so it is removed before the text is read, and such a range stays valid as it is without the flag. The flag is a part of the key of the cache of sets.
- `minVersion` and `outside` compared without the options. They compare with the flag now, since a `SemVer` is read again without its build metadata otherwise.
- The lowest version above a build adds the build identifier `0`: a longer list of identifiers is higher, and `0` is the lowest identifier.
