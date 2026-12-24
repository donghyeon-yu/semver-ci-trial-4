# Design

- `foldCase` of `semver/internal/fold-case` gives an identifier in small letters when the flag is set, and the identifier itself otherwise. Only values that are compared go through it, so no text that is kept changes. `compareIdentifiers` stays as it is, because it takes no options.
- `SemVer` and `Range` hold the flag `ignoreCase` beside `loose` and `includePrerelease`, and are read again when it differs. The cache of the sets of a range has the flag in its key, because the comparators that it holds keep their options.
- `minVersion` and `outside` compare without the options of the caller. They now pass `ignoreCase` alone, so that `loose` keeps having no part in those comparisons.
- `Comparator.intersects` and `subset` tell versions apart by their text. They compare the folded text, so that two versions in two cases count as one.
- When `inc` begins the count again after an identifier that it found in another case, it takes the identifier from the prerelease, so that the case that was written stays.
