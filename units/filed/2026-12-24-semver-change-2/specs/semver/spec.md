## ADDED Requirements

### Requirement: Letters compare without their case when it is asked for

With the option `ignoreCase`, the identifiers of a prerelease and of build metadata are compared as if each letter `A` to `Z` in them were a small one, as NuGet compares versions, and the requirements above hold with that difference. A `SemVer` and a `Range` have `ignoreCase`, the flag as a boolean. `v.comparePre` and `v.compareBuild` follow the flag of `v`, and with them each function and each method that compares versions with the options: so two versions that differ in case only are equal, and a comparator and a range admit a version in any case. The texts keep the case in which they were written, among them `version`, `value` and `range`, and the operators `===` and `!==` of `cmp` compare the texts as they are. With the flag, `inc` finds the identifier given at the start of the prerelease in any case and leaves the case that the prerelease has, and with `identifierBase` `false` a prerelease that is the identifier in another case throws `invalid increment argument: identifier already exists`. `compareIgnoreCase(a, b)` of `semver/functions/compare-ignore-case` returns `compare(a, b, { ignoreCase: true })`, and the package exports it from its root.

#### Scenario: Prereleases that differ in case only are equal

- **WHEN** after `const options = { ignoreCase: true };`, `compare("1.0.0-RC.1", "1.0.0-rc.1", options)`, `compare("1.0.0-RC.1", "1.0.0-rc.1")`, `new SemVer("1.0.0-RC.1", options).comparePre("9.9.9-rc.1")` and `compare("1.0.0-Alpha", "1.0.0-alpha.1", options)` are evaluated in this order
- **THEN** they give `0`, `-1`, `0` and `-1`

#### Scenario: Letters are ordered as small letters

- **WHEN** after `const options = { ignoreCase: true };`, `compare("1.0.0-RC", "1.0.0-beta", options)`, `compare("1.0.0-RC", "1.0.0-beta")`, `compare("1.0.0-beta.2", "1.0.0-BETA.10", options)` and `compare("1.0.0-9", "1.0.0-A", options)` are evaluated in this order
- **THEN** they give `1`, `-1`, `-1` and `-1`

#### Scenario: Build metadata is compared without its case

- **WHEN** after `const options = { ignoreCase: true };`, `compareBuild("1.0.0+ABC", "1.0.0+abc", options)`, `compareBuild("1.0.0+B", "1.0.0+a", options)`, `compareBuild("1.0.0+B", "1.0.0+a")` and `new SemVer("1.0.0+Sha.2", options).compareBuild("1.0.0+sha.1")` are evaluated in this order
- **THEN** they give `0`, `1`, `-1` and `1`

#### Scenario: Relations hold between versions in two cases

- **WHEN** after `const options = { ignoreCase: true };`, `eq("1.0.0-RC", "1.0.0-rc", options)`, `neq("1.0.0-RC", "1.0.0-rc", options)`, `gt("1.0.0-RC", "1.0.0-beta", options)`, `cmp("1.0.0-RC", "<=", "1.0.0-rc", options)` and `cmp("1.0.0-RC", "===", "1.0.0-rc", options)` are evaluated in this order
- **THEN** they give `true`, `false`, `true`, `true` and `false`

#### Scenario: A text keeps the case it was written in

- **WHEN** after `const options = { ignoreCase: true };`, `valid("1.0.0-RC.1", options)`, `new Comparator(">=1.0.0-RC.1", options).value` and `new Range("^1.0.0-RC.1", options).range` are evaluated in this order
- **THEN** they give `"1.0.0-RC.1"`, `">=1.0.0-RC.1"` and `">=1.0.0-RC.1 <2.0.0-0"`

#### Scenario: A comparator tests a version in another case

- **WHEN** after `const options = { ignoreCase: true };`, `new Comparator("=1.0.0-RC.1", options).test("1.0.0-rc.1")`, `new Comparator("=1.0.0-RC.1").test("1.0.0-rc.1")`, `new Comparator(">1.0.0-RC.1", options).test("1.0.0-rc.1")` and `new Comparator("<1.0.0-rc", options).test("1.0.0-BETA")` are evaluated in this order
- **THEN** they give `true`, `false`, `false` and `true`

#### Scenario: A range admits a version in another case

- **WHEN** after `const options = { ignoreCase: true };`, `satisfies("1.0.0-BETA.2", ">=1.0.0-beta.1 <1.0.0", options)`, `satisfies("1.0.0-BETA.2", ">=1.0.0-beta.1 <1.0.0")`, `satisfies("1.0.0-rc.1", "1.0.0-RC.1", options)` and `satisfies("1.0.0-Alpha", "^1.0.0-beta", options)` are evaluated in this order
- **THEN** they give `true`, `false`, `true` and `false`

#### Scenario: The highest and the lowest version are found in any case

- **WHEN** after `const options = { ignoreCase: true }; const versions = ["1.0.0-RC.1", "1.0.0-beta.2", "1.0.0-rc.1"];`, `maxSatisfying(versions, ">=1.0.0-alpha", options)`, `minSatisfying(versions, ">=1.0.0-alpha", options)` and `maxSatisfying(["1.0.0-RC.2", "1.0.0-beta.2"], ">=1.0.0-alpha")` are evaluated in this order
- **THEN** they give `"1.0.0-RC.1"`, `"1.0.0-beta.2"` and `"1.0.0-beta.2"`

#### Scenario: A list is sorted without regard to case

- **WHEN** after `const list = ["1.0.0-RC.1", "1.0.0-beta.2", "1.0.0-Alpha"];`, `[...list].sort(compareIgnoreCase)`, `sort([...list], { ignoreCase: true })`, `compareIgnoreCase("1.0.0-RC", "1.0.0-rc")` and `compareIgnoreCase("=1.0.0", "1.0.0")` are evaluated in this order
- **THEN** they give `["1.0.0-Alpha", "1.0.0-beta.2", "1.0.0-RC.1"]`, `["1.0.0-Alpha", "1.0.0-beta.2", "1.0.0-RC.1"]`, `0` and a thrown `TypeError` with the message `"Invalid Version: =1.0.0"`

#### Scenario: An increment goes on with an identifier in another case

- **WHEN** after `const options = { ignoreCase: true };`, `inc("1.0.0-RC.1", "prerelease", options, "rc")`, `inc("1.0.0-RC.1", "prerelease", "rc")`, `inc("1.0.0-Alpha.Beta.1", "prerelease", options, "alpha.beta")` and `inc("1.0.0-RC.1", "prerelease", options, "beta")` are evaluated in this order
- **THEN** they give `"1.0.0-RC.2"`, `"1.0.0-rc.0"`, `"1.0.0-Alpha.Beta.2"` and `"1.0.0-beta.0"`

#### Scenario: An identifier that is there in another case exists already

- **WHEN** `new SemVer("1.0.0-DEV", { ignoreCase: true }).inc("prerelease", "dev", false)` and `new SemVer("1.0.0-DEV").inc("prerelease", "dev", false).version` are evaluated in this order
- **THEN** they give a thrown `Error` with the message `"invalid increment argument: identifier already exists"` and `"1.0.0-dev"`

#### Scenario: The lowest version of a range is found in any case

- **WHEN** after `const options = { ignoreCase: true };`, `minVersion(">=1.0.0-beta >=1.0.0-RC", options).version`, `minVersion(">=1.0.0-beta >=1.0.0-RC").version`, `minVersion("1.0.0-RC || 1.0.0-beta", options).version` and `minVersion("1.0.0-RC || 1.0.0-beta").version` are evaluated in this order
- **THEN** they give `"1.0.0-RC"`, `"1.0.0-beta"`, `"1.0.0-beta"` and `"1.0.0-RC"`

#### Scenario: A version in another case is not outside a range

- **WHEN** after `const options = { ignoreCase: true };`, `gtr("1.0.0-rc", "1.0.0-RC", options)`, `gtr("1.0.0-rc", "1.0.0-RC")`, `ltr("1.0.0-beta", "1.0.0-RC", options)` and `ltr("1.0.0-beta", "1.0.0-RC")` are evaluated in this order
- **THEN** they give `false`, `true`, `true` and `false`

#### Scenario: Ranges that differ in case only meet

- **WHEN** after `const options = { ignoreCase: true };`, `intersects("<=1.0.0-RC", ">=1.0.0-rc", options)`, `intersects("<=1.0.0-RC", ">=1.0.0-rc")`, `subset("1.0.0-RC", ">=1.0.0-rc", options)` and `subset("1.0.0-RC", ">=1.0.0-rc")` are evaluated in this order
- **THEN** they give `true`, `false`, `true` and `false`

## MODIFIED Requirements

### Requirement: Options are read from an object or from a flag

`parseOptions(options)` of `semver/internal/parse-options` returns an empty object for a value that is falsy, the object `{ loose: true }` for any other value whose `typeof` is not `"object"`, and the value itself otherwise. Of the options, `loose` lets versions and ranges be written loosely, `includePrerelease` lets ranges admit prereleases and `ignoreCase` lets letters compare without their case, as the requirements below say.

#### Scenario: A falsy value gives empty options

- **WHEN** `parseOptions(undefined)`, `parseOptions(null)`, `parseOptions(false)`, `parseOptions(0)` and `parseOptions("")` are evaluated in this order
- **THEN** they give `{}`, `{}`, `{}`, `{}` and `{}`

#### Scenario: Another value that is not an object means loose

- **WHEN** after `const options = { loose: false, rtl: true };`, `parseOptions(true)`, `parseOptions(1)`, `parseOptions("hello")`, `parseOptions(options) === options` and `parseOptions(/a/) instanceof RegExp` are evaluated in this order
- **THEN** they give `{ loose: true }`, `{ loose: true }`, `{ loose: true }`, `true` and `true`

### Requirement: A SemVer is read from a SemVer

`new SemVer(version, options)` with a `SemVer` as `version` returns that `SemVer` itself when its `loose`, `includePrerelease` and `ignoreCase` equal the three flags of the options, and otherwise reads its `version` with the options.

#### Scenario: A SemVer with the same flags is returned as it is

- **WHEN** after `const v = new SemVer("1.2.3-beta+build", { loose: true, includePrerelease: true });`, `new SemVer(v, { loose: true, includePrerelease: true }) === v`, `new SemVer(v) === v`, `new SemVer(v).raw` and `new SemVer(v, true).includePrerelease` are evaluated in this order
- **THEN** they give `true`, `false`, `"1.2.3-beta"` and `false`

#### Scenario: A SemVer is read again when the flag for the case differs

- **WHEN** after `const v = new SemVer("1.2.3-RC"); const w = new SemVer(v, { ignoreCase: true });`, `w === v`, `[v.ignoreCase, w.ignoreCase]`, `new SemVer(w, { ignoreCase: true }) === w`, `w.compare("1.2.3-rc")` and `new SemVer(w).compare("1.2.3-rc")` are evaluated in this order
- **THEN** they give `false`, `[false, true]`, `true`, `0` and `-1`

### Requirement: A range is made from a range or a comparator, and its sets are cached

`new Range(range, options)` with a `Range` returns it when its `loose`, `includePrerelease` and `ignoreCase` equal the three flags of the options, and otherwise reads its `raw` with the options. With a `Comparator` it makes a range whose `raw` is the `value` of the comparator and whose `set` is `[[comparator]]`; that range has no `options`, `loose`, `includePrerelease` or `ignoreCase`, and its `test` of a version with a prerelease throws a `TypeError`, as reading `includePrerelease` of `undefined` throws. The sets read from a part of a text are kept in a cache of the 1000 parts, each with the three flags, read last, so that two ranges with the same part and the same flags share the same array of comparators.

#### Scenario: A range or a comparator becomes a range

- **WHEN** after `const loose = new Range("1.2.3", { loose: true }); const c = new Comparator(">=1.2.3");`, `new Range(loose, true) === loose`, `new Range(loose) === loose`, `new Range(c).raw`, `new Range(c).set[0][0] === c`, `new Range("1.0.0").set[0] === new Range("1.0.0").set[0]` and `new Range("1.0.0").set[0] === new Range("1.0.0", { includePrerelease: true }).set[0]` are evaluated in this order
- **THEN** they give `true`, `false`, `">=1.2.3"`, `true`, `true` and `false`

#### Scenario: A range made from a comparator has no options

- **WHEN** after `const c = new Comparator(">=1.2.3");`, `new Range(c).options`, `new Range(c).test("1.2.4")` and `new Range(c).test("1.2.4-1")` are evaluated in this order
- **THEN** they give `undefined`, `true` and a thrown `TypeError` with the message `"Cannot read properties of undefined (reading 'includePrerelease')"`

#### Scenario: Ranges that read the case in two ways do not share their sets

- **WHEN** after `const options = { ignoreCase: true }; const r = new Range("1.2.3-RC", options);`, `new Range("1.2.3-RC").set[0] === r.set[0]`, `new Range(r, options) === r`, `new Range(new Range("1.2.3-RC"), options).test("1.2.3-rc")` and `new Range(r).test("1.2.3-rc")` are evaluated in this order
- **THEN** they give `false`, `true`, `true` and `false`
