## ADDED Requirements

### Requirement: Build metadata counts when it is asked for

With the option `includeBuild`, build metadata is a part of each version that is read with the options, and the requirements above hold with these differences. A `SemVer` and a `Range` have `includeBuild`, the flag as a boolean. The `version` of a `SemVer` goes on with `+` and its build identifiers joined by `.` when it has any. `v.compare(other)`, when `compareMain` and `comparePre` give `0`, returns `v.compareBuild(other)`, so a version without build metadata is lower than the same version with it, and each function that is given the options compares so. `inc` removes the build metadata of the version, and so does `truncate` to `major`, `minor` or `patch`. The version of a comparator is read with the flags `loose` and `includeBuild` of its options, so `operator`, `semver` and `value` name one build. A range does not lose its build metadata: a comparator without `~`, `^` or an x part keeps it, a tilde range and a caret range keep it in the lower bound, and a partial version with a missing or x part loses it. In a hyphen range the bound of a version with build metadata is `>=` or `<=` followed by that version, with `includePrerelease` too. So `1.4.0` admits `1.4.0` and not `1.4.0+7`, while `>=1.4.0` and `^1.4.0` admit both. For a comparator `>`, `minVersion` takes its version with the identifier `0` added to its build metadata.

#### Scenario: A version keeps its build metadata in its text

- **WHEN** after `const options = { includeBuild: true };`, `new SemVer("1.4.0-rc.1+7.a", options).version`, `new SemVer("1.4.0+7", options).includeBuild`, `valid("v1.4.0+7", options)`, `clean(" =1.4.0+7 ", options)` and `valid("1.4.0", options)` are evaluated in this order
- **THEN** they give `"1.4.0-rc.1+7.a"`, `true`, `"1.4.0+7"`, `"1.4.0+7"` and `"1.4.0"`

#### Scenario: Versions that differ in build metadata only are ordered by it

- **WHEN** after `const options = { includeBuild: true };`, `compare("1.4.0+7", "1.4.0+12", options)`, `compare("1.4.0", "1.4.0+1", options)`, `compare("1.4.1", "1.4.0+9", options)`, `compare("1.4.0-rc+2", "1.4.0-rc+1", options)`, `eq("1.4.0+7", "1.4.0+8", options)` and `eq("1.4.0+7", "1.4.0+8")` are evaluated in this order
- **THEN** they give `-1`, `-1`, `1`, `1`, `false` and `true`

#### Scenario: An increment and a truncation drop the build metadata

- **WHEN** after `const options = { includeBuild: true };`, `inc("1.4.0+7", "patch", options)`, `inc("1.4.0+7", "prerelease", options, "rc")`, `new SemVer("1.4.0+7", options).inc("minor").raw`, `truncate("1.4.2+7", "minor", options)` and `truncate("1.4.2+7", "prerelease", options)` are evaluated in this order
- **THEN** they give `"1.4.1"`, `"1.4.1-rc.0"`, `"1.5.0"`, `"1.4.0"` and `"1.4.2+7"`

#### Scenario: A comparator names one build

- **WHEN** after `const c = new Comparator(">=1.4.0+7", { includeBuild: true });`, `c.value`, `c.test("1.4.0+6")`, `c.test("1.4.0+8")`, `c.test("1.4.0")`, `c.test("1.4.1")` and `new Comparator("=1.4.0+7").value` are evaluated in this order
- **THEN** they give `">=1.4.0+7"`, `false`, `true`, `false`, `true` and `"1.4.0"`

#### Scenario: A range admits builds by their order

- **WHEN** after `const options = { includeBuild: true }; const r = new Range("1.4.0+7", options);`, `r.range`, `r.test("1.4.0+7")`, `r.test("1.4.0+8")`, `satisfies("1.4.0+8", "1.4.0+7")`, `satisfies("1.4.0+7", "1.4.0", options)`, `satisfies("1.4.0+7", "^1.4.0", options)` and `satisfies("1.4.0+7", "<=1.4.0", options)` are evaluated in this order
- **THEN** they give `"1.4.0+7"`, `true`, `false`, `true`, `false`, `true` and `false`

#### Scenario: A caret and a tilde start at a build

- **WHEN** after `const options = { includeBuild: true };`, `new Range("^1.4.0+7", options).range`, `new Range("~1.4.0-rc.1+7", options).range`, `new Range("^0.0.3+7", options).range` and `new Range("1.4.x+7", options).range` are evaluated in this order
- **THEN** they give `">=1.4.0+7 <2.0.0-0"`, `">=1.4.0-rc.1+7 <1.5.0-0"`, `">=0.0.3+7 <0.0.4-0"` and `">=1.4.0 <1.5.0-0"`

#### Scenario: A hyphen range starts and ends at a build

- **WHEN** after `const options = { includeBuild: true };`, `new Range("1.4.0+7 - 1.5.0+2", options).range`, `new Range("1.4.0 - 1.5.0-rc+2", options).range`, `new Range("1.4.0+7 - 1.5.0+2", { includeBuild: true, includePrerelease: true }).range` and `new Range("1.4.0+7 - 1.5.0+2").range` are evaluated in this order
- **THEN** they give `">=1.4.0+7 <=1.5.0+2"`, `">=1.4.0 <=1.5.0-rc+2"`, `">=1.4.0+7 <=1.5.0+2"` and `">=1.4.0 <=1.5.0"`

#### Scenario: The highest and the lowest build are found

- **WHEN** after `const options = { includeBuild: true }; const versions = ["1.4.0+7", "1.4.0+12", "1.4.0"];`, `maxSatisfying(versions, "1.4.x", options)`, `minSatisfying(versions, "1.4.x", options)`, `maxSatisfying(versions, "<1.4.0+12", options)` and `maxSatisfying(versions, "1.4.x")` are evaluated in this order
- **THEN** they give `"1.4.0+12"`, `"1.4.0"`, `"1.4.0+7"` and `"1.4.0+7"`

#### Scenario: The lowest version above a build is found

- **WHEN** after `const options = { includeBuild: true };`, `minVersion(">=1.4.0+7", options).version`, `minVersion(">1.4.0+7", options).version`, `minVersion(">1.4.0", options).version`, `minVersion(">1.4.0-rc", options).version` and `minVersion(">1.4.0+7").version` are evaluated in this order
- **THEN** they give `"1.4.0+7"`, `"1.4.0+7.0"`, `"1.4.0+0"`, `"1.4.0-rc+0"` and `"1.4.1"`

#### Scenario: Ranges of builds are compared with a version and with each other

- **WHEN** after `const options = { includeBuild: true };`, `gtr("1.4.0+8", "1.4.0+7", options)`, `gtr("1.4.0+8", "1.4.0+7")`, `ltr("1.4.0+6", ">=1.4.0+7", options)`, `subset(">=1.4.0+7", ">=1.4.0+5", options)`, `subset(">=1.4.0+5", ">=1.4.0+7", options)` and `intersects("1.4.0+7", ">=1.4.0+8", options)` are evaluated in this order
- **THEN** they give `true`, `false`, `true`, `true`, `false` and `false`

## MODIFIED Requirements

### Requirement: Options are read from an object or from a flag

`parseOptions(options)` of `semver/internal/parse-options` returns an empty object for a value that is falsy, the object `{ loose: true }` for any other value whose `typeof` is not `"object"`, and the value itself otherwise. Of the options, `loose` lets versions and ranges be written loosely, `includePrerelease` lets ranges admit prereleases and `includeBuild` lets build metadata count, as the requirements below say.

#### Scenario: A falsy value gives empty options

- **WHEN** `parseOptions(undefined)`, `parseOptions(null)`, `parseOptions(false)`, `parseOptions(0)` and `parseOptions("")` are evaluated in this order
- **THEN** they give `{}`, `{}`, `{}`, `{}` and `{}`

#### Scenario: Another value that is not an object means loose

- **WHEN** after `const options = { loose: false, rtl: true };`, `parseOptions(true)`, `parseOptions(1)`, `parseOptions("hello")`, `parseOptions(options) === options` and `parseOptions(/a/) instanceof RegExp` are evaluated in this order
- **THEN** they give `{ loose: true }`, `{ loose: true }`, `{ loose: true }`, `true` and `true`

### Requirement: A SemVer is read from a SemVer

`new SemVer(version, options)` with a `SemVer` as `version` returns that `SemVer` itself when its `loose`, `includePrerelease` and `includeBuild` equal the three flags of the options, and otherwise reads its `version` with the options. When the options have `includeBuild` and the `SemVer` does not, `+` and its build identifiers joined by `.` are read after its `version`, if it has any.

#### Scenario: A SemVer with the same flags is returned as it is

- **WHEN** after `const v = new SemVer("1.2.3-beta+build", { loose: true, includePrerelease: true });`, `new SemVer(v, { loose: true, includePrerelease: true }) === v`, `new SemVer(v) === v`, `new SemVer(v).raw` and `new SemVer(v, true).includePrerelease` are evaluated in this order
- **THEN** they give `true`, `false`, `"1.2.3-beta"` and `false`

#### Scenario: A SemVer is read again when the flag for build metadata differs

- **WHEN** after `const v = new SemVer("1.2.3+7"); const w = new SemVer(v, { includeBuild: true });`, `w === v`, `w.version`, `new SemVer(w, { includeBuild: true }) === w`, `new SemVer(w, { includeBuild: true, loose: true }).version` and `new SemVer(w).version` are evaluated in this order
- **THEN** they give `false`, `"1.2.3+7"`, `true`, `"1.2.3+7"` and `"1.2.3"`

### Requirement: A range is made from a range or a comparator, and its sets are cached

`new Range(range, options)` with a `Range` returns it when its `loose`, `includePrerelease` and `includeBuild` equal the three flags of the options, and otherwise reads its `raw` with the options. With a `Comparator` it makes a range whose `raw` is the `value` of the comparator and whose `set` is `[[comparator]]`; that range has no `options`, `loose`, `includePrerelease` or `includeBuild`, and its `test` of a version with a prerelease throws a `TypeError`, as reading `includePrerelease` of `undefined` throws. The sets read from a part of a text are kept in a cache of the 1000 parts, each with the three flags, read last, so that two ranges with the same part and the same flags share the same array of comparators.

#### Scenario: A range or a comparator becomes a range

- **WHEN** after `const loose = new Range("1.2.3", { loose: true }); const c = new Comparator(">=1.2.3");`, `new Range(loose, true) === loose`, `new Range(loose) === loose`, `new Range(c).raw`, `new Range(c).set[0][0] === c`, `new Range("1.0.0").set[0] === new Range("1.0.0").set[0]` and `new Range("1.0.0").set[0] === new Range("1.0.0", { includePrerelease: true }).set[0]` are evaluated in this order
- **THEN** they give `true`, `false`, `">=1.2.3"`, `true`, `true` and `false`

#### Scenario: A range made from a comparator has no options

- **WHEN** after `const c = new Comparator(">=1.2.3");`, `new Range(c).options`, `new Range(c).test("1.2.4")` and `new Range(c).test("1.2.4-1")` are evaluated in this order
- **THEN** they give `undefined`, `true` and a thrown `TypeError` with the message `"Cannot read properties of undefined (reading 'includePrerelease')"`

#### Scenario: Ranges with and without build metadata do not share their sets

- **WHEN** after `const options = { includeBuild: true }; const r = new Range("1.2.3+7", options);`, `new Range("1.2.3+7").set[0] === r.set[0]`, `new Range(r, options) === r`, `new Range(new Range("1.2.3+7"), options).range` and `new Range(r).range` are evaluated in this order
- **THEN** they give `false`, `true`, `"1.2.3+7"` and `"1.2.3"`
