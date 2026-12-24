# semver

## Purpose

`semver` reads versions in the form of Semantic Versioning 2.0.0, compares and increments them, and tests them against ranges of versions. The package exports from its root, by name, `parse`, `valid`, `clean`, `inc`, `diff`, `major`, `minor`, `patch`, `prerelease`, `compare`, `rcompare`, `compareLoose`, `compareBuild`, `sort`, `rsort`, `gt`, `lt`, `eq`, `neq`, `gte`, `lte`, `cmp`, `coerce`, `truncate`, `Comparator`, `Range`, `satisfies`, `toComparators`, `maxSatisfying`, `minSatisfying`, `minVersion`, `validRange`, `outside`, `gtr`, `ltr`, `intersects`, `simplifyRange`, `subset`, `SemVer`, `re`, `src`, `tokens`, `SEMVER_SPEC_VERSION`, `RELEASE_TYPES`, `compareIdentifiers` and `rcompareIdentifiers`, each the export of that name of the module that the requirements below give for it, except `tokens`, which is the export `t` of `semver/internal/re`; and `semver/classes` exports `SemVer`, `Range` and `Comparator` in the same way. In the requirements, a whitespace character is one of `WHITESPACE_CHARACTERS`, a text is trimmed as `String.prototype.trim` trims it, a version given to a function is a `SemVer` or a text, and options that a requirement says are read as options are read as `parseOptions` reads them. Where a requirement gives the form of a version, of a partial version or of a comparator, the form is bounded: a number that may start with `0` has at most 256 digits and one that may not at most 257; a prerelease identifier that holds a letter or `-` has at most 256 digits before the first of them and at most 250 letters, digits and `-` after it; and an identifier of build metadata has at most 250 characters. A text that needs more does not have the form, and where the form may be followed by more text, as in `coerce` and `trimComparatorWhitespace`, it is matched as a regular expression with greedy repetitions matches it.

## Requirements

### Requirement: The constants of the package are named

`semver/internal/constants` exports `SEMVER_SPEC_VERSION`, the text `"2.0.0"`; `RELEASE_TYPES`, the array `["major", "premajor", "minor", "preminor", "patch", "prepatch", "prerelease"]`; `RANGE_OPERATORS`, the array `["=", "!=", "<", "<=", ">", ">=", "~", "^"]` of the operators that a version in a range may have, which the package exports from its root as it does the two before it; `MAX_LENGTH`, `256`, the most characters of a version text; `MAX_SAFE_INTEGER`, the value of `Number.MAX_SAFE_INTEGER`; `MAX_SAFE_COMPONENT_LENGTH`, `16`, the most digits of a number that `coerce` reads; `MAX_SAFE_BUILD_LENGTH`, `250`, which is `MAX_LENGTH` less 6; and `WHITESPACE_CHARACTERS`, an array of each character from U+0000 to U+FFFF that the class `\s` of a regular expression matches, each a text of one character, in the order of their codes.

#### Scenario: The spec version, the release types and the limits are named

- **WHEN** `SEMVER_SPEC_VERSION`, `RELEASE_TYPES` and `[MAX_LENGTH, MAX_SAFE_INTEGER, MAX_SAFE_COMPONENT_LENGTH, MAX_SAFE_BUILD_LENGTH]` are evaluated in this order
- **THEN** they give `"2.0.0"`, `["major", "premajor", "minor", "preminor", "patch", "prepatch", "prerelease"]` and `[256, 9007199254740991, 16, 250]`

#### Scenario: The whitespace characters are those of the class of whitespace

- **WHEN** `WHITESPACE_CHARACTERS.length`, `WHITESPACE_CHARACTERS.slice(0, 6)` and `WHITESPACE_CHARACTERS.slice(-4)` are evaluated in this order
- **THEN** they give `25`, `["\t", "\n", "\u000b", "\f", "\r", " "]` and `["\u202f", "\u205f", "\u3000", "\ufeff"]`

#### Scenario: The operators of a range are named

- **WHEN** `RANGE_OPERATORS` and `new Set(RANGE_OPERATORS).size` are evaluated in this order
- **THEN** they give `["=", "!=", "<", "<=", ">", ">=", "~", "^"]` and `8`

### Requirement: Identifiers are compared

`compareIdentifiers(a, b)` of `semver/internal/identifiers` takes two identifiers, each a text or a number, and returns `-1`, `0` or `1` as `a` comes before, with or after `b`. Two numbers compare by value. Otherwise, when both, written as texts, are made of the digits `0` to `9` only, they compare as the numbers they write; when only one of them is, that one comes first; and when neither is, they are equal when they are the same text and otherwise compare as texts, code unit by code unit, as the operator `<` compares them. `rcompareIdentifiers(a, b)` returns `compareIdentifiers(b, a)`.

#### Scenario: Identifiers of digits compare as numbers

- **WHEN** `compareIdentifiers("2", "10")`, `compareIdentifiers(10, 2)`, `compareIdentifiers("01", 1)` and `compareIdentifiers(1, 1)` are evaluated in this order
- **THEN** they give `-1`, `1`, `0` and `0`

#### Scenario: An identifier of digits comes before one with other characters

- **WHEN** `compareIdentifiers("999", "alpha")`, `compareIdentifiers("beta", "1")`, `compareIdentifiers("alpha", "beta")`, `compareIdentifiers("beta", "Beta")`, `rcompareIdentifiers("alpha", "beta")` and `rcompareIdentifiers("0", "0")` are evaluated in this order
- **THEN** they give `-1`, `1`, `-1`, `1`, `1` and `0`

### Requirement: Options are read from an object or from a flag

`parseOptions(options)` of `semver/internal/parse-options` returns an empty object for a value that is falsy, the object `{ loose: true }` for any other value whose `typeof` is not `"object"`, and the value itself otherwise. Of the options, `loose` lets versions and ranges be written loosely, `includePrerelease` lets ranges admit prereleases, `ignoreCase` lets letters compare without their case and `includeBuild` lets build metadata count, as the requirements below say.

#### Scenario: A falsy value gives empty options

- **WHEN** `parseOptions(undefined)`, `parseOptions(null)`, `parseOptions(false)`, `parseOptions(0)` and `parseOptions("")` are evaluated in this order
- **THEN** they give `{}`, `{}`, `{}`, `{}` and `{}`

#### Scenario: Another value that is not an object means loose

- **WHEN** after `const options = { loose: false, rtl: true };`, `parseOptions(true)`, `parseOptions(1)`, `parseOptions("hello")`, `parseOptions(options) === options` and `parseOptions(/a/) instanceof RegExp` are evaluated in this order
- **THEN** they give `{ loose: true }`, `{ loose: true }`, `{ loose: true }`, `true` and `true`

### Requirement: The regular expressions of versions and ranges are named

`semver/internal/re` exports `t`, an object that maps each of the names NUMERICIDENTIFIER, NUMERICIDENTIFIERLOOSE, NONNUMERICIDENTIFIER, MAINVERSION, MAINVERSIONLOOSE, PRERELEASEIDENTIFIER, PRERELEASEIDENTIFIERLOOSE, PRERELEASE, PRERELEASELOOSE, BUILDIDENTIFIER, BUILD, FULLPLAIN, FULL, LOOSEPLAIN, LOOSE, GTLT, XRANGEIDENTIFIERLOOSE, XRANGEIDENTIFIER, XRANGEPLAIN, XRANGEPLAINLOOSE, XRANGE, XRANGELOOSE, COERCEPLAIN, COERCE, COERCEFULL, COERCERTL, COERCERTLFULL, LONETILDE, TILDETRIM, TILDE, TILDELOOSE, LONECARET, CARETTRIM, CARET, CARETLOOSE, COMPARATORLOOSE, COMPARATOR, COMPARATORTRIM, HYPHENRANGE, HYPHENRANGELOOSE, STAR, GTE0, GTE0PRE, EXCLUSION, EXCLUSIONLOOSE, COMMA, PRERELEASEWILDCARD and PRERELEASEWILDCARDLOOSE, in this order, to the numbers from `0` to `47`; `re`, an array that holds a regular expression at each of those numbers; and `src`, an array that holds at each number the source text of the regular expression of `re` there. The expressions of COERCERTL, COERCERTLFULL, TILDETRIM, CARETTRIM, COMPARATORTRIM, EXCLUSION, EXCLUSIONLOOSE and COMMA have the flag `g`, and the others no flag. `re[t.FULL]` matches a whole text in the form of a version that `SemVer` reads in strict mode, and `re[t.LOOSE]` one in loose mode, the limits of length and size aside; groups 1 to 5 of either capture the major, minor and patch numbers, the prerelease and the build metadata. `re[t.EXCLUSION]` matches each `!=` with the partial version after it in a part of a range in strict mode, and `re[t.EXCLUSIONLOOSE]` in loose mode, each with the whitespace character before it; groups 1 to 5 of either capture the parts of the partial version, its prerelease and its build metadata. `re[t.COMMA]` matches a comma between two characters that are neither whitespace nor a comma, with the whitespace around it and the character before it, which group 1 captures. `re[t.PRERELEASEWILDCARD]` matches a whole comparator whose prerelease ends with a wildcard in strict mode, and `re[t.PRERELEASEWILDCARDLOOSE]` one in loose mode; group 1 of either captures the operator, group 2 the three numbers joined by `.`, and group 6 the identifiers before the `*`, each with the `.` after it.

#### Scenario: Tokens number the regular expressions

- **WHEN** `t` and `[re.length, src.length]` are evaluated in this order
- **THEN** they give `{ NUMERICIDENTIFIER: 0, NUMERICIDENTIFIERLOOSE: 1, NONNUMERICIDENTIFIER: 2, MAINVERSION: 3, MAINVERSIONLOOSE: 4, PRERELEASEIDENTIFIER: 5, PRERELEASEIDENTIFIERLOOSE: 6, PRERELEASE: 7, PRERELEASELOOSE: 8, BUILDIDENTIFIER: 9, BUILD: 10, FULLPLAIN: 11, FULL: 12, LOOSEPLAIN: 13, LOOSE: 14, GTLT: 15, XRANGEIDENTIFIERLOOSE: 16, XRANGEIDENTIFIER: 17, XRANGEPLAIN: 18, XRANGEPLAINLOOSE: 19, XRANGE: 20, XRANGELOOSE: 21, COERCEPLAIN: 22, COERCE: 23, COERCEFULL: 24, COERCERTL: 25, COERCERTLFULL: 26, LONETILDE: 27, TILDETRIM: 28, TILDE: 29, TILDELOOSE: 30, LONECARET: 31, CARETTRIM: 32, CARET: 33, CARETLOOSE: 34, COMPARATORLOOSE: 35, COMPARATOR: 36, COMPARATORTRIM: 37, HYPHENRANGE: 38, HYPHENRANGELOOSE: 39, STAR: 40, GTE0: 41, GTE0PRE: 42, EXCLUSION: 43, EXCLUSIONLOOSE: 44, COMMA: 45, PRERELEASEWILDCARD: 46, PRERELEASEWILDCARDLOOSE: 47 }` and `[48, 48]`

#### Scenario: A version is matched and its parts captured

- **WHEN** `re[t.FULL].exec("v1.2.3-beta.1+build.5").slice(1)`, `re[t.FULL].test("=1.2.3")`, `re[t.LOOSE].test("=1.2.3")`, `src[t.FULL] === re[t.FULL].source` and `[re[t.COMPARATORTRIM].flags, re[t.FULL].flags]` are evaluated in this order
- **THEN** they give `["1", "2", "3", "beta.1", "build.5"]`, `false`, `true`, `true` and `["g", ""]`

#### Scenario: The exclusions of a part of a range are matched

- **WHEN** `"^1.0.0 !=1.2.3 != 1.4.x".match(re[t.EXCLUSION])`, `[..."!=1.2.3-rc+b".matchAll(re[t.EXCLUSION])][0].slice(1)`, `"!=01.2.3".match(re[t.EXCLUSION])` and `"!=01.2.3".match(re[t.EXCLUSIONLOOSE])` are evaluated in this order
- **THEN** they give `[" !=1.2.3", " != 1.4.x"]`, `["1", "2", "3", "rc", "b"]`, `null` and `["!=01.2.3"]`

#### Scenario: The commas between comparators are matched

- **WHEN** `">= 1.2.0, < 1.2.5,<2".match(re[t.COMMA])`, `">=1.2.0 , <2".replace(re[t.COMMA], "$1 ")` and `", 1.2.0,,1.3.0 ,".match(re[t.COMMA])` are evaluated in this order
- **THEN** they give `["0, ", "5,"]`, `">=1.2.0 <2"` and `null`

#### Scenario: A comparator with a prerelease wildcard is matched and its parts captured

- **WHEN** after `const m = re[t.PRERELEASEWILDCARD].exec(">=v1.2.3-beta.1.*");`, `[m[1], m[2], m[6]]`, `re[t.PRERELEASEWILDCARD].exec("1.2.3-*")[6]`, `re[t.PRERELEASEWILDCARD].test("01.2.3-*")` and `re[t.PRERELEASEWILDCARDLOOSE].test("01.2.3-*")` are evaluated in this order
- **THEN** they give `[">=", "1.2.3", "beta.1."]`, `""`, `false` and `true`

### Requirement: A cache keeps the entries used last

`new LRUCache()` of `semver/internal/lrucache` makes an empty cache whose `max` is `1000` and whose `map` is a `Map` of its entries, from the one used first to the one used last. `get(key)` returns the value of the key, or `undefined`, and makes a key that it finds the one used last. `delete(key)` removes the key and returns whether it was there. `set(key, value)` returns the cache: when the key is there, it removes it and adds nothing; otherwise, when the value is not `undefined`, it first removes the key used first if the cache holds `max` entries, and then adds the key as the one used last.

#### Scenario: The entry used first goes when the cache is full

- **WHEN** after `const cache = new LRUCache(); for (let i = 0; i < 1000; i++) cache.set(i, i); cache.get(0); cache.set(1000, "new");`, `cache.get(0)`, `cache.get(1)`, `cache.get(1000)` and `cache.map.size` are evaluated in this order
- **THEN** they give `0`, `undefined`, `"new"` and `1000`

#### Scenario: Setting a key that is there removes it

- **WHEN** after `const cache = new LRUCache(); cache.set("a", 1); cache.set("a", 2); cache.set("b", undefined);`, `cache.get("a")`, `cache.map.has("b")`, `cache.set("c", 3) === cache`, `cache.delete("c")` and `cache.delete("c")` are evaluated in this order
- **THEN** they give `undefined`, `false`, `true`, `true` and `false`

### Requirement: Whitespace after an operator is removed

`trimComparatorWhitespace(range)` of `semver/internal/trim-comparator-whitespace` returns the text without the whitespace that stands between an operator and the version after it. It reads the text from the start. Where an optional whitespace character, an optional operator — `<=`, `>=`, `<`, `>` or `=`, the longest that fits — and then one whitespace character and a version follow each other, it removes that last whitespace character and reads on after the version. Where a version stands otherwise, after an optional operator, it reads on after the version. Anywhere else it reads on from the next character. A version here is a prefix of any number of `v`, `=` and whitespace characters, followed either by three numbers of digits joined by `.`, an optional prerelease and optional build metadata, where the prerelease is an optional `-` and identifiers joined by `.`, each digits, or any digits followed by a letter or `-` and then letters, digits and `-`, and the build metadata is `+` and identifiers of letters, digits and `-` joined by `.`; or, where the text there is not three such numbers, by one to three parts joined by `.`, each `0`, digits that do not start with `0`, `x`, `X` or `*`, where three parts may be followed by `-` and a prerelease whose identifiers of digits do not start with `0`, and by build metadata.

#### Scenario: The whitespace after an operator is removed

- **WHEN** `trimComparatorWhitespace(">= 1.2.3 < 2.0.0")`, `trimComparatorWhitespace(" > 1")`, `trimComparatorWhitespace("> = 1")` and `trimComparatorWhitespace("> invalid")` are evaluated in this order
- **THEN** they give `">=1.2.3 <2.0.0"`, `" >1"`, `">= 1"` and `"> invalid"`

#### Scenario: The prefix and the parts of a version are not read again

- **WHEN** `trimComparatorWhitespace("= = 1")`, `trimComparatorWhitespace(">= v = 1")`, `trimComparatorWhitespace("v = 1")`, `trimComparatorWhitespace("1.2.3-dev= 1")` and `trimComparatorWhitespace("1.2v= 1")` are evaluated in this order
- **THEN** they give `"== 1"`, `">=v = 1"`, `"v = 1"`, `"1.2.3-dev=1"` and `"1.2v= 1"`

### Requirement: A version is read into its parts

`new SemVer(version, options)` of `semver/classes/semver` reads a version text, with its options read as options. Once trimmed, the text in strict mode is an optional `v`, then the major, minor and patch numbers joined by `.`, each `0` or digits that do not start with `0`; then optionally `-` and the prerelease, identifiers joined by `.`, each `0`, digits that do not start with `0`, or any digits followed by a letter or `-` and then letters, digits and `-`; then optionally `+` and the build metadata, identifiers of letters, digits and `-` joined by `.`. The instance has `raw`, the text as given; `major`, `minor` and `patch`, numbers; `prerelease`, an array of the prerelease identifiers, in which an identifier of digits is a number when it is lower than `MAX_SAFE_INTEGER` and a text otherwise; `build`, an array of the build identifiers as texts; `version`, the major, minor and patch numbers joined by `.` and, when there is a prerelease, `-` and its identifiers joined by `.`; `options`, the options as read; and `loose` and `includePrerelease`, the two flags of the options as booleans. `format()` writes `version` again from the parts and returns it, and `toString()` returns `version`. `SemVer` is a class: called without `new`, it throws a `TypeError`.

#### Scenario: A version is read into numbers, identifiers and build metadata

- **WHEN** after `const v = new SemVer(" v1.2.3-beta.4+build.05 ");`, `[v.major, v.minor, v.patch]`, `v.prerelease`, `v.build`, `v.raw`, `[v.version, String(v), v.format()]` and `[v.loose, v.includePrerelease]` are evaluated in this order
- **THEN** they give `[1, 2, 3]`, `["beta", 4]`, `["build", "05"]`, `" v1.2.3-beta.4+build.05 "`, `["1.2.3-beta.4", "1.2.3-beta.4", "1.2.3-beta.4"]` and `[false, false]`

#### Scenario: A large numeric prerelease identifier stays a text

- **WHEN** `new SemVer("1.2.3-beta.9007199254740991").prerelease`, `new SemVer("1.2.3-9007199254740990").prerelease` and `SemVer("1.2.3")` are evaluated in this order
- **THEN** they give `["beta", "9007199254740991"]`, `[9007199254740990]` and a thrown `TypeError` with the message `"Class constructor SemVer cannot be invoked without 'new'"`

### Requirement: A text that is not a version throws

`new SemVer(version)` throws a `TypeError` with the message `Invalid version. Must be a string. Got type "<typeof version>".` when the version is neither a text nor a `SemVer`; `version is longer than 256 characters` when the text, before it is trimmed, is longer than `MAX_LENGTH`; `Invalid Version: <the text as given>` when the trimmed text is not in the form of a version; and `Invalid major version`, `Invalid minor version` or `Invalid patch version` when that number is greater than `MAX_SAFE_INTEGER`.

#### Scenario: A text not in the form of a version throws

- **WHEN** `new SemVer("1.2.3.4")`, `new SemVer("01.2.3")`, `new SemVer("1.2")` and `new SemVer(" 1.2.3 x")` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the message `"Invalid Version: 1.2.3.4"`, a thrown `TypeError` with the message `"Invalid Version: 01.2.3"`, a thrown `TypeError` with the message `"Invalid Version: 1.2"` and a thrown `TypeError` with the message `"Invalid Version:  1.2.3 x"`

#### Scenario: A value that is not a text, a long text and a large number throw

- **WHEN** `new SemVer(1.2)`, `new SemVer(null)`, `new SemVer("1".repeat(254) + ".0.0")`, `new SemVer("9007199254740992.0.0")` and `new SemVer("0.0.9007199254740992")` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the message `"Invalid version. Must be a string. Got type \"number\"."`, a thrown `TypeError` with the message `"Invalid version. Must be a string. Got type \"object\"."`, a thrown `TypeError` with the message `"version is longer than 256 characters"`, a thrown `TypeError` with the message `"Invalid major version"` and a thrown `TypeError` with the message `"Invalid patch version"`

### Requirement: A loose version is read

With the flag `loose`, `new SemVer` also reads a text that starts with any number of `=`, `v` and whitespace characters, whose numbers may start with `0`, whose prerelease may follow the patch number without `-`, and whose prerelease identifiers of digits may start with `0`; each number is read by its value. In strict mode such a text throws.

#### Scenario: A loose version is read by the value of its numbers

- **WHEN** `new SemVer("=v 01.02.03-beta.01", true).version`, `new SemVer("1.2.3foo", { loose: true }).prerelease`, `new SemVer("=1.2.3")` and `new SemVer("1.2.3foo")` are evaluated in this order
- **THEN** they give `"1.2.3-beta.1"`, `["foo"]`, a thrown `TypeError` with the message `"Invalid Version: =1.2.3"` and a thrown `TypeError` with the message `"Invalid Version: 1.2.3foo"`

### Requirement: A SemVer is read from a SemVer

`new SemVer(version, options)` with a `SemVer` as `version` returns that `SemVer` itself when its `loose`, `includePrerelease`, `ignoreCase` and `includeBuild` equal the four flags of the options, and otherwise reads its `version` with the options. When the options have `includeBuild` and the `SemVer` does not, `+` and its build identifiers joined by `.` are read after its `version`, if it has any.

#### Scenario: A SemVer with the same flags is returned as it is

- **WHEN** after `const v = new SemVer("1.2.3-beta+build", { loose: true, includePrerelease: true });`, `new SemVer(v, { loose: true, includePrerelease: true }) === v`, `new SemVer(v) === v`, `new SemVer(v).raw` and `new SemVer(v, true).includePrerelease` are evaluated in this order
- **THEN** they give `true`, `false`, `"1.2.3-beta"` and `false`

#### Scenario: A SemVer is read again when the flag for the case differs

- **WHEN** after `const v = new SemVer("1.2.3-RC"); const w = new SemVer(v, { ignoreCase: true });`, `w === v`, `[v.ignoreCase, w.ignoreCase]`, `new SemVer(w, { ignoreCase: true }) === w`, `w.compare("1.2.3-rc")` and `new SemVer(w).compare("1.2.3-rc")` are evaluated in this order
- **THEN** they give `false`, `[false, true]`, `true`, `0` and `-1`

#### Scenario: A SemVer is read again when the flag for build metadata differs

- **WHEN** after `const v = new SemVer("1.2.3+7"); const w = new SemVer(v, { includeBuild: true });`, `w === v`, `w.version`, `new SemVer(w, { includeBuild: true }) === w`, `new SemVer(w, { includeBuild: true, loose: true }).version` and `new SemVer(w).version` are evaluated in this order
- **THEN** they give `false`, `"1.2.3+7"`, `true`, `"1.2.3+7"` and `"1.2.3"`

### Requirement: Versions are ordered by precedence

`v.compare(other)` returns `-1`, `0` or `1` as `v` is lower than, equal to or higher than `other`. `other` is a `SemVer` or a text; a text equal to `v.version` gives `0`, and any other text is read as a `SemVer` with the options of `v`, which may throw. Two versions with the same `version` are equal, so build metadata does not count. Otherwise `v.compareMain(other)` decides when it is not `0`, and `v.comparePre(other)` when it is. `compareMain` compares the major, then the minor, then the patch numbers. `comparePre` gives `0` when neither has a prerelease, and a version without a prerelease is higher than one with; two prereleases compare identifier by identifier from the first, by `compareIdentifiers` where they differ, and when one runs out first it is lower. Both read a text as `compare` does.

#### Scenario: Major, minor and patch numbers are compared first

- **WHEN** after `const v = new SemVer("1.2.3");`, `v.compare("1.2.4")`, `v.compare("1.10.0")`, `v.compare("0.9.9")`, `v.compare("1.2.3+build")`, `v.compareMain("1.2.3-pre")`, `v.compare("=1.2.3")` and `new SemVer("1.2.3", true).compare("=1.2.3")` are evaluated in this order
- **THEN** they give `-1`, `-1`, `1`, `0`, `0`, a thrown `TypeError` with the message `"Invalid Version: =1.2.3"` and `0`

#### Scenario: A prerelease is lower than its release

- **WHEN** `new SemVer("1.0.0-alpha").compare("1.0.0-alpha.1")`, `new SemVer("1.0.0-alpha.1").compare("1.0.0-alpha.beta")`, `new SemVer("1.0.0-beta.11").compare("1.0.0-beta.2")`, `new SemVer("1.0.0-rc.1").compare("1.0.0")` and `new SemVer("1.2.3-alpha.0.pr.1").comparePre("9.9.9-alpha.0.pr.1")` are evaluated in this order
- **THEN** they give `-1`, `-1`, `1`, `-1` and `0`

### Requirement: Build metadata is ordered

`v.compareBuild(other)` compares the build identifiers of `v` and of `other`, read as `compare` reads it, identifier by identifier from the first, by `compareIdentifiers` where they differ; when one runs out first it is lower, so a version without build metadata is lower than one with. The major, minor and patch numbers and the prerelease do not count.

#### Scenario: Build identifiers are compared one by one

- **WHEN** after `const v = new SemVer("1.0.0+0");`, `new SemVer("1.0.0").compareBuild(v)`, `v.compareBuild("1.0.0+0.0")`, `v.compareBuild("1.0.0+1")`, `new SemVer("1.0.0+1.0").compareBuild("1.0.0+1")`, `new SemVer("2.0.0+a").compareBuild("1.0.0+b")` and `v.compareBuild("1.0.0+0")` are evaluated in this order
- **THEN** they give `-1`, `-1`, `-1`, `1`, `-1` and `0`

### Requirement: A version is incremented by a release type

`v.inc(release, identifier, identifierBase)` changes `v` and returns it. After it, `version` is written again from the parts and `raw` is `version`, followed by `+` and the build identifiers joined by `.` when there are any. With `major`, the major number goes up by one unless the minor and patch numbers are `0` and there is a prerelease; the minor and patch numbers become `0` and the prerelease is removed. With `minor`, the minor number goes up by one unless the patch number is `0` and there is a prerelease; the patch number becomes `0` and the prerelease is removed. With `patch`, the patch number goes up by one unless there is a prerelease, which is removed. With `release`, the prerelease is removed, and a version without one throws an `Error` with the message `version <raw> is not a prerelease`. A release type other than these and those of the next requirement throws an `Error` with the message `invalid increment argument: <release>`. `incrementRelease(version, release)` of `semver/internal/increment-release` makes the changes of `major`, `minor`, `patch` and `release` to the numbers and the prerelease of a `SemVer`, and throws as `inc` does for a version without a prerelease and for any other release type; it leaves `version`, `raw` and `build` as they are and returns nothing. `inc` calls it for these release types.

#### Scenario: Major, minor and patch numbers go up

- **WHEN** after `const v = new SemVer("1.2.3+build.1");`, `new SemVer("1.2.3").inc("major").version`, `new SemVer("1.2.3").inc("minor").version`, `new SemVer("1.2.3").inc("patch").version`, `v.inc("minor") === v` and `[v.version, v.raw]` are evaluated in this order
- **THEN** they give `"2.0.0"`, `"1.3.0"`, `"1.2.4"`, `true` and `["1.3.0", "1.3.0+build.1"]`

#### Scenario: A prerelease is released by a release type

- **WHEN** `new SemVer("1.0.0-1").inc("major").version`, `new SemVer("1.2.0-1").inc("minor").version`, `new SemVer("1.2.3-1").inc("patch").version`, `new SemVer("1.2.3-beta").inc("release").version`, `new SemVer("1.2.3-1").inc("major").version`, `new SemVer("1.2.3").inc("release")` and `new SemVer("1.2.3").inc("fake")` are evaluated in this order
- **THEN** they give `"1.0.0"`, `"1.2.0"`, `"1.2.3"`, `"1.2.3"`, `"2.0.0"`, a thrown `Error` with the message `"version 1.2.3 is not a prerelease"` and a thrown `Error` with the message `"invalid increment argument: fake"`

#### Scenario: A function of its own raises the numbers of a version

- **WHEN** after `const v = new SemVer("1.2.3+build");`, `incrementRelease(v, "minor")`, `[v.major, v.minor, v.patch]`, `[v.version, v.raw]` and `v.format()` are evaluated in this order
- **THEN** they give `undefined`, `[1, 3, 0]`, `["1.2.3", "1.2.3+build"]` and `"1.3.0"`

#### Scenario: A function of its own releases a prerelease

- **WHEN** after `const v = new SemVer("2.0.0-rc.1"); const w = new SemVer("2.0.0-rc.1"); incrementRelease(v, "release"); incrementRelease(w, "major");`, `v.prerelease`, `v.format()` and `w.format()` are evaluated in this order
- **THEN** they give `[]`, `"2.0.0"` and `"2.0.0"`

#### Scenario: The function for release types throws as an increment does

- **WHEN** `incrementRelease(new SemVer("1.2.3"), "release")`, `incrementRelease(new SemVer("1.2.3"), "prerelease")` and `incrementRelease(new SemVer("1.2.3"), "fake")` are evaluated in this order
- **THEN** they give a thrown `Error` with the message `"version 1.2.3 is not a prerelease"`, a thrown `Error` with the message `"invalid increment argument: prerelease"` and a thrown `Error` with the message `"invalid increment argument: fake"`

### Requirement: A prerelease is incremented

With `premajor`, `preminor` and `prepatch`, `inc` removes the prerelease, raises the version as `major`, `minor` and `patch` raise a version without a prerelease, and then increments as `pre` does. With `prerelease`, it raises the patch number as `patch` does when there is no prerelease, and then increments as `pre` does. With `pre`, where the base is the number that `identifierBase` gives, a number or a text of digits, and `0` when it is `undefined` or `false`: a version without a prerelease gets the prerelease `[base]`; otherwise the last identifier that is a number goes up by one, or to the base when that is higher, and when there is none, the base is added at the end. Then, when the identifier is given and not empty, the prerelease becomes `[identifier, base]`, or `[identifier]` when `identifierBase` is `false`, unless the prerelease starts with the identifiers of `identifier`, split at `.` and each equal by `compareIdentifiers`, and `Number` of the identifier after them is not `NaN`. Before it changes anything, `inc` with a release type that starts with `pre` throws an `Error` with the message `invalid increment argument: identifier is empty` when the identifier is empty and `identifierBase` is `false`, `invalid identifier: <identifier>` when the identifier is not empty and `-` followed by it is not a prerelease as the version reads one in its mode, and `invalid identifier base: <identifierBase>` when `identifierBase` is neither `undefined` nor `false` and is not a whole number, `0` or more and less than `MAX_SAFE_INTEGER`, written in digits only. With `pre` and `identifierBase` `false`, a version whose prerelease has no number and is written as the identifier throws `invalid increment argument: identifier already exists`. `incrementPrerelease(version, identifier, identifierBase)` of `semver/internal/increment-prerelease` makes the change of `pre` to the prerelease of a `SemVer`, and throws when the identifier already exists and for a wrong `identifierBase` as `inc` does, before it changes anything; it does not check the identifier otherwise, leaves the numbers, `version`, `raw` and `build` as they are, and returns nothing. `inc` calls it for each release type of this requirement.

#### Scenario: A prerelease is added or raised

- **WHEN** `new SemVer("1.2.3").inc("premajor").version`, `new SemVer("1.2.3").inc("preminor").version`, `new SemVer("1.2.3").inc("prepatch").version`, `new SemVer("1.2.3").inc("prerelease").version`, `new SemVer("1.2.4-0").inc("prerelease").version`, `new SemVer("1.2.3-alpha").inc("prerelease").version` and `new SemVer("1.2.3-alpha.1.beta").inc("prerelease").version` are evaluated in this order
- **THEN** they give `"2.0.0-0"`, `"1.3.0-0"`, `"1.2.4-0"`, `"1.2.4-0"`, `"1.2.4-1"`, `"1.2.3-alpha.0"` and `"1.2.3-alpha.2.beta"`

#### Scenario: A prerelease is named by an identifier

- **WHEN** `new SemVer("1.2.3").inc("prerelease", "beta").version`, `new SemVer("1.2.4-beta.0").inc("prerelease", "beta").version`, `new SemVer("1.2.4-alpha.3").inc("prerelease", "beta").version`, `new SemVer("1.2.3").inc("premajor", "rc", "1").version` and `new SemVer("1.2.3").inc("prerelease", "dev", false).version` are evaluated in this order
- **THEN** they give `"1.2.4-beta.0"`, `"1.2.4-beta.1"`, `"1.2.4-beta.0"`, `"2.0.0-rc.1"` and `"1.2.4-dev"`

#### Scenario: A wrong identifier throws and changes nothing

- **WHEN** after `const v = new SemVer("1.0.0");`, `v.inc("prerelease", "hot/mess")`, `v.version`, `new SemVer("1.2.3").inc("prerelease", "", false)` and `new SemVer("1.2.3-dev").inc("prerelease", "dev", false)` are evaluated in this order
- **THEN** they give a thrown `Error` with the message `"invalid identifier: hot/mess"`, `"1.0.0"`, a thrown `Error` with the message `"invalid increment argument: identifier is empty"` and a thrown `Error` with the message `"invalid increment argument: identifier already exists"`

#### Scenario: A prerelease starts at its base

- **WHEN** `new SemVer("1.2.3").inc("prerelease", "beta", 42).version`, `new SemVer("1.2.3").inc("premajor", undefined, "7").version`, `new SemVer("1.2.4-alpha.3").inc("prerelease", "beta", "42").version` and `new SemVer("1.2.4-beta").inc("prerelease", undefined, 42).version` are evaluated in this order
- **THEN** they give `"1.2.4-beta.42"`, `"2.0.0-7"`, `"1.2.4-beta.42"` and `"1.2.4-beta.42"`

#### Scenario: A number of a prerelease goes up to its base at least

- **WHEN** `new SemVer("1.2.4-beta.3").inc("prerelease", "beta", 42).version`, `new SemVer("1.2.4-beta.41").inc("prerelease", "beta", 42).version`, `new SemVer("1.2.4-beta.50").inc("prerelease", "beta", 42).version` and `new SemVer("1.2.4-3.rc").inc("pre", undefined, "10").version` are evaluated in this order
- **THEN** they give `"1.2.4-beta.42"`, `"1.2.4-beta.42"`, `"1.2.4-beta.51"` and `"1.2.4-10.rc"`

#### Scenario: A base that is not a whole number throws and changes nothing

- **WHEN** after `const v = new SemVer("1.0.0");`, `v.inc("premajor", "beta", -1)`, `v.inc("prerelease", "beta", 1.5)`, `v.inc("prerelease", "beta", "one")`, `v.inc("prerelease", "beta", 9007199254740991)`, `v.version` and `v.inc("minor", "beta", "one").version` are evaluated in this order
- **THEN** they give a thrown `Error` with the message `"invalid identifier base: -1"`, a thrown `Error` with the message `"invalid identifier base: 1.5"`, a thrown `Error` with the message `"invalid identifier base: one"`, a thrown `Error` with the message `"invalid identifier base: 9007199254740991"`, `"1.0.0"` and `"1.1.0"`

#### Scenario: A function of its own raises the prerelease of a version

- **WHEN** after `const v = new SemVer("1.2.3-beta.4");`, `incrementPrerelease(v)`, `v.prerelease`, `[v.version, v.raw]` and `v.format()` are evaluated in this order
- **THEN** they give `undefined`, `["beta", 5]`, `["1.2.3-beta.4", "1.2.3-beta.4"]` and `"1.2.3-beta.5"`

#### Scenario: A function of its own names a prerelease

- **WHEN** after `const v = new SemVer("1.2.3-beta.4"); const w = new SemVer("1.2.3"); incrementPrerelease(v, "rc", "1"); incrementPrerelease(w, "rc", false);`, `v.format()` and `w.format()` are evaluated in this order
- **THEN** they give `"1.2.3-rc.1"` and `"1.2.3-rc"`

#### Scenario: The function for prereleases leaves the check of an identifier to an increment

- **WHEN** after `const v = new SemVer("1.2.3"); incrementPrerelease(v, "hot/mess");`, `v.prerelease` and `incrementPrerelease(new SemVer("1.2.3-dev"), "dev", false)` are evaluated in this order
- **THEN** they give `["hot/mess", 0]` and a thrown `Error` with the message `"invalid increment argument: identifier already exists"`

#### Scenario: The function for prereleases reads the base itself

- **WHEN** after `const v = new SemVer("1.2.3-beta.4");`, `incrementPrerelease(v, "beta", "one")`, `v.prerelease`, `incrementPrerelease(v, "beta", 42)` and `v.prerelease` are evaluated in this order
- **THEN** they give a thrown `Error` with the message `"invalid identifier base: one"`, `["beta", 4]`, `undefined` and `["beta", 42]`

### Requirement: Two versions are compared

`compare(a, b, options)` of `semver/functions/compare` reads `a` and `b` as `new SemVer(a, options)` and `new SemVer(b, options)` read them, which may throw, and returns `a.compare(b)` of those.

#### Scenario: Two versions are compared by precedence

- **WHEN** `compare("1.2.3", "1.2.4")`, `compare("2.0.0", "1.9.9")`, `compare("1.2.3-beta", "1.2.3")` and `compare("1.2.3+a", "1.2.3+b")` are evaluated in this order
- **THEN** they give `-1`, `1`, `-1` and `0`

#### Scenario: Both versions are read with the options

- **WHEN** `compare("=1.2.3", "v1.2.3", true)`, `compare("=1.2.3", "1.2.3")` and `compare(new SemVer("1.2.3"), "1.2.3")` are evaluated in this order
- **THEN** they give `0`, a thrown `TypeError` with the message `"Invalid Version: =1.2.3"` and `0`

### Requirement: Versions are compared in reverse or loosely

`rcompare(a, b, loose)` of `semver/functions/rcompare` returns `compare(b, a, loose)`, and `compareLoose(a, b)` of `semver/functions/compare-loose` returns `compare(a, b, true)`.

#### Scenario: The order is turned around or loose

- **WHEN** `rcompare("1.0.0", "1.0.1")`, `rcompare("1.0.0+0", "1.0.0")`, `compareLoose("01.02.03", "1.2.3")` and `compareLoose("1.2.3foo", "1.2.3-foo")` are evaluated in this order
- **THEN** they give `1`, `0`, `0` and `0`

### Requirement: Versions are compared and sorted with their build metadata

`compareBuild(a, b, loose)` of `semver/functions/compare-build` reads both as `compare` does and returns `a.compare(b)`, or, when that is `0`, `a.compareBuild(b)`. `sort(list, loose)` of `semver/functions/sort` sorts the array in place by `compareBuild` and returns it, and `rsort(list, loose)` of `semver/functions/rsort` sorts it the other way round.

#### Scenario: Equal versions are ordered by their build metadata

- **WHEN** `compareBuild("1.0.0+0", "1.0.0")`, `compareBuild("1.0.0", "1.0.0+0")`, `compareBuild("1.0.1", "1.0.0+9")` and `compareBuild("1.0.0+1.0", "1.0.0+1")` are evaluated in this order
- **THEN** they give `1`, `-1`, `1` and `1`

#### Scenario: A list is sorted in place

- **WHEN** after `const list = ["1.2.3+1", "1.2.3+0", "1.2.3", "5.9.6", "0.1.2"];`, `sort(list) === list`, `list` and `rsort(["1.2.3+1", "1.2.3+0", "1.2.3", "5.9.6", "0.1.2"])` are evaluated in this order
- **THEN** they give `true`, `["0.1.2", "1.2.3", "1.2.3+0", "1.2.3+1", "5.9.6"]` and `["5.9.6", "1.2.3+1", "1.2.3+0", "1.2.3", "0.1.2"]`

### Requirement: Two versions are related

`gt`, `gte`, `lt`, `lte`, `eq` and `neq`, each of the module `semver/functions/<its name>` and called as `(a, b, loose)`, return whether `compare(a, b, loose)` is greater than, at least, less than, at most, equal to or other than `0`.

#### Scenario: Relations follow precedence

- **WHEN** `gt("1.2.4", "1.2.3")`, `gte("1.2.3", "1.2.3+build")`, `lt("1.2.3-beta", "1.2.3")`, `lte("1.2.3", "1.2.2")`, `eq("1.2.3", "1.2.3+build")` and `neq("1.2.3", "1.2.4")` are evaluated in this order
- **THEN** they give `true`, `true`, `true`, `false`, `true` and `true`

#### Scenario: Relations read loose versions

- **WHEN** `eq("=1.2.3", "1.2.3", true)`, `gt("01.2.4", "1.2.3", { loose: true })` and `lt("=1.2.3", "1.2.4")` are evaluated in this order
- **THEN** they give `true`, `true` and a thrown `TypeError` with the message `"Invalid Version: =1.2.3"`

### Requirement: A relation is chosen by an operator

`cmp(a, op, b, loose)` of `semver/functions/cmp` returns, for the `op` `===`, whether the two are the same text, where a `SemVer` counts as its `version` and a text as itself; for `!==`, whether they are not; for `""`, `=` and `==`, `eq(a, b, loose)`; for `!=`, `neq`; and for `>`, `>=`, `<` and `<=`, `gt`, `gte`, `lt` and `lte`. Any other `op` throws a `TypeError` with the message `Invalid operator: <op>`.

#### Scenario: Each operator gives its relation

- **WHEN** `cmp("1.2.3", "", "1.2.3+b")`, `cmp("1.2.3", "==", "v1.2.3")`, `cmp("1.2.3", "!=", "1.2.4")`, `cmp("1.2.4", ">", "1.2.3")` and `cmp("1.2.3", "<=", "1.2.3")` are evaluated in this order
- **THEN** they give `true`, `true`, `true`, `true` and `true`

#### Scenario: Strict equality compares the texts

- **WHEN** `cmp("1.2.3", "===", "v1.2.3")`, `cmp(new SemVer("v1.2.3"), "===", new SemVer("1.2.3"))`, `cmp("1.2.3", "!==", "v1.2.3")` and `cmp("1.2.3", "a frog", "4.5.6")` are evaluated in this order
- **THEN** they give `false`, `true`, `true` and a thrown `TypeError` with the message `"Invalid operator: a frog"`

### Requirement: A version is parsed or null

`parse(version, options, throwErrors)` of `semver/functions/parse` returns a `SemVer` given as `version` as it is, whatever the options. Otherwise it returns `new SemVer(version, options)`; when that throws, it returns `null`, or, when `throwErrors` is `true`, throws the error.

#### Scenario: A version is parsed

- **WHEN** after `const v = new SemVer("1.2.3");`, `parse("1.2.3").version`, `parse("=1.2.3", true).version`, `parse(" v1.2.3 ").raw` and `parse(v, { loose: true }) === v` are evaluated in this order
- **THEN** they give `"1.2.3"`, `"1.2.3"`, `" v1.2.3 "` and `true`

#### Scenario: A text that is not a version gives null or throws

- **WHEN** `parse("1.2.3.4")`, `parse(/1.2.3/)`, `parse(null)`, `parse("bad", null, true)` and `parse([], null, true)` are evaluated in this order
- **THEN** they give `null`, `null`, `null`, a thrown `TypeError` with the message `"Invalid Version: bad"` and a thrown `TypeError` with the message `"Invalid version. Must be a string. Got type \"object\"."`

### Requirement: A version is validated or cleaned

`valid(version, options)` of `semver/functions/valid` returns the `version` of `parse(version, options)`, or `null` when that is `null`. `clean(version, options)` of `semver/functions/clean` trims the text, removes the `=` and `v` characters at its start, and returns the `version` of `parse` of the rest with the options, or `null`.

#### Scenario: A valid version is written without its build metadata

- **WHEN** `valid("v1.2.3")`, `valid("1.2.3-beta+build")`, `valid("4.2.0foo", true)`, `valid("1.2")` and `valid(new SemVer("4.5.6"))` are evaluated in this order
- **THEN** they give `"1.2.3"`, `"1.2.3-beta"`, `"4.2.0-foo"`, `null` and `"4.5.6"`

#### Scenario: A version is cleaned of its prefix

- **WHEN** `clean("  =v1.2.3   ")`, `clean("0.12.0-dev.1150+3c22cecee")`, `clean("~1.2.3")`, `clean(">1.2.3")` and `clean("1.2.x")` are evaluated in this order
- **THEN** they give `"1.2.3"`, `"0.12.0-dev.1150"`, `null`, `null` and `null`

### Requirement: The parts of a version are read

`major(version, loose)`, `minor(version, loose)` and `patch(version, loose)`, each of the module `semver/functions/<its name>`, return that number of `new SemVer(version, loose)`, which throws for a text that is not a version. `prerelease(version, options)` of `semver/functions/prerelease` returns the `prerelease` array of `parse(version, options)` when it holds identifiers, and `null` when it is empty or the text is not a version.

#### Scenario: The numbers of a version are read

- **WHEN** `major(" v8.2.3 ")`, `minor("1.2.3")`, `patch("1.2.3-4")`, `major("=21.2.3", true)` and `major("1.2")` are evaluated in this order
- **THEN** they give `8`, `2`, `3`, `21` and a thrown `TypeError` with the message `"Invalid Version: 1.2"`

#### Scenario: The prerelease of a version is read

- **WHEN** `prerelease("1.2.2-alpha.1")`, `prerelease("0.6.1beta", true)`, `prerelease("1.0.0")` and `prerelease("~2.0.0-alpha.1")` are evaluated in this order
- **THEN** they give `["alpha", 1]`, `["beta"]`, `null` and `null`

### Requirement: The difference between two versions is named

`diff(version1, version2)` of `semver/functions/diff` reads both with `parse(version, null, true)`, so a text that is not a version throws, and returns `null` when they compare equal. Otherwise, of the higher and the lower of the two: when the lower has a prerelease and the higher has none, it returns `major` when the minor and patch numbers of the lower are `0`, and, when the two have the same major, minor and patch numbers, `minor` when the minor number of the lower is not `0` and its patch number is `0`, and `patch` otherwise. In every other case it returns the first of `major`, `minor` and `patch` whose number differs between the two, with `pre` before it when the higher has a prerelease, or `prerelease` when none differs.

#### Scenario: The first part that differs is named

- **WHEN** `diff("1.2.3", "0.2.3")`, `diff("1.2.3", "1.3.3")`, `diff("1.2.3", "1.2.4-pre")`, `diff("1.0.0-1", "2.0.0-1")`, `diff("1.1.0-pre-1", "1.1.0-pre-2")` and `diff("1.0.0", "1.0.0+build")` are evaluated in this order
- **THEN** they give `"major"`, `"minor"`, `"prepatch"`, `"premajor"`, `"prerelease"` and `null`

#### Scenario: A prerelease and a release after it are told apart

- **WHEN** `diff("1.0.0-1", "1.0.0")`, `diff("0.1.0-1", "0.1.0")`, `diff("1.0.1-1", "1.0.1")`, `diff("1.0.0-1", "1.1.1")`, `diff("1.7.2-1", "1.8.1")` and `diff("1.1.0", "1.1.0-pre")` are evaluated in this order
- **THEN** they give `"major"`, `"minor"`, `"patch"`, `"major"`, `"minor"` and `"minor"`

#### Scenario: Diff of a text that is not a version throws

- **WHEN** `diff("bad", "1.2.3")` and `diff("1.2.3", "1.2")` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the message `"Invalid Version: bad"` and a thrown `TypeError` with the message `"Invalid Version: 1.2"`

### Requirement: A version text is incremented

`inc(version, release, options, identifier, identifierBase)` of `semver/functions/inc` reads a new `SemVer` from the `version` of a `SemVer`, or from a text, with the options, so the version given does not change; it increments that with `inc(release, identifier, identifierBase)` and returns its `version`, or `null` when reading or incrementing throws. When `options` is a text, it is the identifier, the argument after it is the base, and there are no options.

#### Scenario: A text is incremented to a new text

- **WHEN** `inc("1.2.3", "minor")`, `inc("=1.2.3", "patch", true)`, `inc("1.2.3", "prerelease", "beta")`, `inc("1.2.3", "premajor", "rc", "1")` and `inc("1.2.3", "prerelease", { loose: false }, "dev", false)` are evaluated in this order
- **THEN** they give `"1.3.0"`, `"1.2.4"`, `"1.2.4-beta.0"`, `"2.0.0-rc.1"` and `"1.2.4-dev"`

#### Scenario: A version that cannot be incremented gives null

- **WHEN** after `const v = new SemVer("1.2.3");`, `inc("bad", "patch")`, `inc("1.2.3", "fake")`, `inc(v, "major")` and `v.version` are evaluated in this order
- **THEN** they give `null`, `null`, `"2.0.0"` and `"1.2.3"`

#### Scenario: A text is incremented from a base

- **WHEN** `inc("2.0.0-beta.1", "prerelease", "beta", "42")`, `inc("1.2.3", "preminor", {}, "rc", 3)`, `inc("2.0.0-beta.42", "prerelease", "beta", "42")` and `inc("2.0.0-beta.1", "prerelease", "beta", "forty")` are evaluated in this order
- **THEN** they give `"2.0.0-beta.42"`, `"1.3.0-rc.3"`, `"2.0.0-beta.43"` and `null`

### Requirement: A version is coerced from a text

`coerce(version, options)` of `semver/functions/coerce` returns a `SemVer` given as `version` as it is, reads a number as its decimal text, and returns `null` for any other value that is not a text. Its options are `options` itself, or `{}` when that is falsy. In the text it looks for a run of one to 16 digits that has no digit before it, followed by up to two more runs of one to 16 digits, each after a `.`, where the last run has no digit after it. The runs are the major, minor and patch numbers, and a missing one is `0`. It takes the first place in the text where that is found, and returns `parse` of the version they make with the options, which is `null` for a number greater than `MAX_SAFE_INTEGER`; when nothing is found it returns `null`.

#### Scenario: The first version in a text is taken

- **WHEN** after `const v = new SemVer("1.2.3");`, `coerce("v3.4 replaces v3.3.1").version`, `coerce("42.6.7.9.3-alpha").version`, `coerce(".1").version`, `coerce(10).version`, `coerce(v) === v`, `coerce("version one")` and `coerce({ version: "1.2.3" })` are evaluated in this order
- **THEN** they give `"3.4.0"`, `"42.6.7"`, `"1.0.0"`, `"10.0.0"`, `true`, `null` and `null`

#### Scenario: A run of more than 16 digits is not a number

- **WHEN** `coerce("1".repeat(17) + ".2").version`, `coerce("1." + "2".repeat(17) + ".3").version`, `coerce("9".repeat(16))` and `coerce("1".repeat(17))` are evaluated in this order
- **THEN** they give `"2.0.0"`, `"1.0.0"`, `null` and `null`

### Requirement: A version is coerced from the right or with its prerelease

With `rtl`, `coerce` searches the text again and again for the first place where a version is found as above, counting with it the character that ends it when that is not the end of the text: the first search starts at the start of the text, and each other one right after the major number of the place found before. A place found replaces the place kept unless both end at the same character, and the search stops when the place kept ends at the end of the text or no place is found; the place kept gives the version. With `includePrerelease`, the version found may go on, before the character that ends it, with `-` and a prerelease and with `+` and build metadata as `SemVer` reads them in strict mode, and the version returned keeps them.

#### Scenario: The version found last is taken from the right

- **WHEN** `coerce("1.2.3.4", { rtl: true }).version`, `coerce("1.2.3/a/b/c/2.3.4", { rtl: true }).version`, `coerce("1.2.3.4.5/6", { rtl: true }).version` and `coerce("1.2.3.4xyz", { rtl: true }).version` are evaluated in this order
- **THEN** they give `"2.3.4"`, `"2.3.4"`, `"6.0.0"` and `"2.3.4"`

#### Scenario: A prerelease and build metadata are kept

- **WHEN** `coerce("1.2.3-rc.5+rev.6/a", { includePrerelease: true }).raw`, `coerce("1-rc.5", { includePrerelease: true }).version`, `coerce("1.2.3.4-rc.5", { includePrerelease: true }).version` and `coerce("1.2.3.4-rc/7.5+rev.6", { rtl: true, includePrerelease: true }).raw` are evaluated in this order
- **THEN** they give `"1.2.3-rc.5+rev.6"`, `"1.0.0-rc.5"`, `"1.2.3"` and `"7.5.0+rev.6"`

#### Scenario: A build identifier is cut at 250 characters

- **WHEN** `coerce("1.2.3+" + "b".repeat(300), { includePrerelease: true }).build[0].length` and `coerce("1.2.3-" + "b".repeat(300), { includePrerelease: true })` are evaluated in this order
- **THEN** they give `250` and `null`

### Requirement: A version is truncated to a release type

`truncate(version, truncation, options)` of `semver/functions/truncate` returns `null` when `truncation` is not one of `RELEASE_TYPES`. Otherwise it reads a new version with `parse` from the `version` of a `SemVer`, or from a text, with the options, so the version given does not change, and returns `null` when that is `null`. For a type that starts with `pre` it returns the `version` of what it read. For `major`, `minor` and `patch` it removes the prerelease; `major` also sets the minor and patch numbers to `0` and `minor` the patch number, and it returns the version so written.

#### Scenario: A version is cut down to a release type

- **WHEN** `truncate("1.2.3-foo", "patch")`, `truncate("1.2.3", "minor")`, `truncate("4.5.6-rc2+dadb0d", "major")`, `truncate("4.5.6-rc2+dadb0d", "prerelease")` and `truncate("4.5.6+dadb0d", "premajor")` are evaluated in this order
- **THEN** they give `"1.2.3"`, `"1.2.0"`, `"4.0.0"`, `"4.5.6-rc2"` and `"4.5.6"`

#### Scenario: A wrong type or version gives null

- **WHEN** `truncate("1.2.3", "fake")`, `truncate("1.2.3", "release")`, `truncate("fake", "major")` and `truncate(Object.freeze(new SemVer("1.2.3-beta")), "minor")` are evaluated in this order
- **THEN** they give `null`, `null`, `null` and `"1.2.0"`

### Requirement: A comparator is read from a text

`new Comparator(comp, options)` of `semver/classes/comparator`, with its options read as options, returns a `Comparator` given as `comp` as it is when its `loose` equals the flag `loose` of the options, and otherwise reads its `value`. A text is trimmed and each run of whitespace in it becomes one space. The text must then be empty, or an operator — `<`, `>`, `<=`, `>=`, `=` or none — followed by optional whitespace and a version in the form that `SemVer` reads in the mode of the options; otherwise it throws a `TypeError` with the message `Invalid comparator: <the text>`. The instance has `options`; `loose`; `operator`, which is `""` for `=` and for no operator; `semver`, which is `new SemVer(version, loose)` of the version, or `Comparator.ANY` for an empty text; and `value`, which is the operator followed by the `version` of `semver`, or `""` for `ANY`. `toString()` returns `value`. `Comparator.ANY` is one symbol.

#### Scenario: A comparator holds an operator and a version

- **WHEN** after `const c = new Comparator(">= v1.2.3");`, `[c.operator, c.semver.version, c.value, String(c)]`, `new Comparator("=1.2.3").value`, `new Comparator(c) === c` and `new Comparator(c, true) === c` are evaluated in this order
- **THEN** they give `[">=", "1.2.3", ">=1.2.3", ">=1.2.3"]`, `"1.2.3"`, `true` and `false`

#### Scenario: An empty comparator is any version and a wrong one throws

- **WHEN** `new Comparator("").semver === Comparator.ANY`, `new Comparator("").value`, `typeof Comparator.ANY`, `new Comparator("foo bar baz")`, `new Comparator(">=01.2.3")` and `new Comparator(">=01.2.3", true).value` are evaluated in this order
- **THEN** they give `true`, `""`, `"symbol"`, a thrown `TypeError` with the message `"Invalid comparator: foo bar baz"`, a thrown `TypeError` with the message `"Invalid comparator: >=01.2.3"` and `">=1.2.3"`

### Requirement: A comparator tests a version

`c.test(version)` returns `true` when the `semver` of `c` or the version is `Comparator.ANY`. A text is read as a `SemVer` with the options of `c`, and gives `false` when that throws. Otherwise it returns `cmp(version, c.operator, c.semver, c.options)`, so a prerelease is tested as any other version.

#### Scenario: A comparator tests a version by its operator

- **WHEN** after `const c = new Comparator(">=1.2.3");`, `c.test("1.2.4")`, `c.test("1.2.2")`, `c.test("1.2.4-beta")`, `c.test("not a version")`, `c.test(Comparator.ANY)`, `new Comparator("").test("0.0.0-0")` and `new Comparator("<2.0.0").test(new SemVer("2.0.0-beta"))` are evaluated in this order
- **THEN** they give `true`, `false`, `true`, `false`, `true`, `true` and `true`

### Requirement: A range is read from sets of comparators

`new Range(range, options)` of `semver/classes/range`, with its options read as options, reads a text into `set`, an array of sets, each an array of `Comparator`s. `raw` is the text trimmed, with each run of whitespace made one space. It is split at each `||`; each part is trimmed and read into a set as the requirements below say, or into sets when it leaves versions out with `!=`, and a set left empty is dropped; when no set is left, it throws a `TypeError` with the message `Invalid SemVer Range: <raw>`. The part, once the requirements below have rewritten it as a whole, is split at each space into texts; each text is rewritten as the requirements below say; the texts are joined again with one space and split at each run of whitespace, so that a text rewritten to nothing stays, as an empty text, only at the start or the end of the part. Each text is then read as `new Comparator(text, options)`, which throws in strict mode for a text that is not a comparator; in loose mode such a text is left out. The comparators read are the set. `options`, `loose` and `includePrerelease` are as for `SemVer`. `range`, `format()` and `toString()` give the sets joined by `||`, each the `value`s of its comparators joined by a space; the text is written on first use and kept in `formatted`, which is `undefined` until then.

#### Scenario: Sets are joined by bars and comparators by spaces

- **WHEN** after `const r = new Range(" >=1.2.3  <2.0.0 ||  1.5.0 ");`, `r.raw`, `r.formatted`, `[r.range, String(r), r.format(), r.formatted]` and `r.set.map((comparators) => comparators.map(String))` are evaluated in this order
- **THEN** they give `">=1.2.3 <2.0.0 || 1.5.0"`, `undefined`, `[">=1.2.3 <2.0.0||1.5.0", ">=1.2.3 <2.0.0||1.5.0", ">=1.2.3 <2.0.0||1.5.0", ">=1.2.3 <2.0.0||1.5.0"]` and `[[">=1.2.3", "<2.0.0"], ["1.5.0"]]`

#### Scenario: A text that is not a range throws

- **WHEN** `new Range("blerg")`, `new Range("1.2.3 || blerg")`, `new Range("sadf||asdf", { loose: true })` and `new Range("1.2.3 blerg", true).range` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the message `"Invalid comparator: blerg"`, a thrown `TypeError` with the message `"Invalid comparator: blerg"`, a thrown `TypeError` with the message `"Invalid SemVer Range: sadf||asdf"` and `"1.2.3"`

#### Scenario: A comparator rewritten to nothing stays only at an end of its part

- **WHEN** `new Range("^x bad", true).range`, `new Range("bad ^x bad", true)` and `new Range("bad >=0.0.0 bad", true).range` are evaluated in this order
- **THEN** they give `""`, a thrown `TypeError` with the message `"Invalid SemVer Range: bad ^x bad"` and `""`

### Requirement: Whitespace and build metadata in a range are removed

Before its comparators are read, a part of a range loses its build metadata, each `+` followed by identifiers of letters, digits and `-` joined by `.`, of any length; then, after a hyphen range is rewritten, it loses the whitespace after an operator, as `trimComparatorWhitespace` removes it, and the whitespace after `~`, `~>` and `^`. So `>= 1.2.3` is the comparator `>=1.2.3`, and `1.2.3-dev= 1` becomes `1.2.3-dev=1`, which is not a comparator.

#### Scenario: Whitespace after an operator is removed in a range

- **WHEN** `new Range(">= 1.2.3 < \t 2.0.0").range`, `new Range("~ 1.2 >= 1.2.3").range`, `new Range("^ 0.2.3 < 0.3.0").range`, `new Range("1.2.3+build - 2.0.0+build").range` and `new Range("1.2.3 " + " ".repeat(1000) + " <1.3.0").range` are evaluated in this order
- **THEN** they give `">=1.2.3 <2.0.0"`, `">=1.2.0 <1.3.0-0 >=1.2.3"`, `">=0.2.3 <0.3.0-0 <0.3.0"`, `">=1.2.3 <=2.0.0"` and `"1.2.3 <1.3.0"`

#### Scenario: A version glued to the operator after it is not a comparator

- **WHEN** `new Range("\t1.2.3-dev=\n1 ")`, `new Range("\t1.2.3-dev=\n1 ", { loose: true })` and `new Range("1.2.3-dev= 1 || 2.0.0", true).range` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the message `"Invalid comparator: 1.2.3-dev=1"`, a thrown `TypeError` with the message `"Invalid SemVer Range: 1.2.3-dev= 1"` and `"2.0.0"`

### Requirement: A hyphen range is read as two bounds

A part that is two partial versions, as an x-range has them, separated by whitespace, `-` and whitespace, is rewritten into a lower and an upper bound. The lower bound is none when the first part of the first version is `x`, `X` or `*`; `>=M.0.0` when its minor part is missing or an x; `>=M.m.0` when its patch part is; and otherwise `>=` followed by the first version as it is written, its prefix of `v`, `=` and whitespace included; with `includePrerelease`, `-0` is added to a lower bound unless it is that version and the version has a prerelease. The upper bound is none when the first part of the second version is an x; `<M+1.0.0-0` when its minor part is missing or an x; `<M.m+1.0-0` when its patch part is; `<=M.m.p-` and the prerelease when it has a prerelease; `<M.m.p+1-0` with `includePrerelease`; and otherwise `<=` followed by the second version as it is written. So a version written with `=` gives a bound such as `>==1.2.3`, which is not a comparator.

#### Scenario: Two versions joined by a hyphen are bounds

- **WHEN** `new Range("1.2.3 - 2.3.4").range`, `new Range("1.2 - 3.4.5").range`, `new Range("1.2.3 - 3.4").range`, `new Range("1.2.3 - 3").range`, `new Range("* - 2").range`, `new Range("1.2.3-pre - 2.0.0-pre").range` and `new Range("1.2.3 - 2.3.4", { includePrerelease: true }).range` are evaluated in this order
- **THEN** they give `">=1.2.3 <=2.3.4"`, `">=1.2.0 <=3.4.5"`, `">=1.2.3 <3.5.0-0"`, `">=1.2.3 <4.0.0-0"`, `"<3.0.0-0"`, `">=1.2.3-pre <=2.0.0-pre"` and `">=1.2.3-0 <2.3.5-0"`

#### Scenario: A bound keeps the prefix of its version

- **WHEN** `new Range("v1.2.3 - v2.0.0-a").range` and `new Range("=1.2.3 - 2")` are evaluated in this order
- **THEN** they give `">=1.2.3 <=2.0.0-a"` and a thrown `TypeError` with the message `"Invalid comparator: >==1.2.3"`

### Requirement: A tilde range allows changes of the patch number

A comparator of `~` or `~>` followed by a partial version is rewritten: a first part that is an x gives any version; otherwise a missing or x minor part gives `>=M.0.0 <M+1.0.0-0`, whatever follows; otherwise a missing or x patch part gives `>=M.m.0 <M.m+1.0-0`; and `~M.m.p` is `>=M.m.p <M.m+1.0-0`, with the prerelease of the version kept in the lower bound. With `includePrerelease`, `-0` is added to the lower bound when the minor or the patch part is missing or an x.

#### Scenario: A tilde range keeps the minor number

- **WHEN** `new Range("~1.2.3").range`, `new Range("~1.2").range`, `new Range("~1").range`, `new Range("~>3.2.1").range`, `new Range("~1.2.3-beta.2").range`, `new Range("~ 1.0").range` and `new Range("~1.2", { includePrerelease: true }).range` are evaluated in this order
- **THEN** they give `">=1.2.3 <1.3.0-0"`, `">=1.2.0 <1.3.0-0"`, `">=1.0.0 <2.0.0-0"`, `">=3.2.1 <3.3.0-0"`, `">=1.2.3-beta.2 <1.3.0-0"`, `">=1.0.0 <1.1.0-0"` and `">=1.2.0-0 <1.3.0-0"`

### Requirement: A caret range allows changes that keep the first number that is not zero

A comparator of `^` followed by a partial version is rewritten: `^M.m.p` is `>=M.m.p <M+1.0.0-0` when `M` is not `0`, `>=0.m.p <0.m+1.0-0` when `M` is `0` and `m` is not, and `>=0.0.p <0.0.p+1-0` when both are `0`, with the prerelease of the version kept in the lower bound; a missing or x patch part gives `>=M.m.0 <M+1.0.0-0`, or `>=0.m.0 <0.m+1.0-0` when `M` is `0`; a missing or x minor part gives `>=M.0.0 <M+1.0.0-0`; and a first part that is an x is any version. With `includePrerelease`, `-0` is added to the lower bound when the minor or the patch part is missing or an x.

#### Scenario: A caret range keeps the first number that is not zero

- **WHEN** `new Range("^1.2.3").range`, `new Range("^0.2.3").range`, `new Range("^0.0.3").range`, `new Range("^1.2.3-beta.2").range`, `new Range("^0.0.3-beta").range`, `new Range("^1.2").range`, `new Range("^0.0").range`, `new Range("^0.x").range` and `new Range("^1.2", { includePrerelease: true }).range` are evaluated in this order
- **THEN** they give `">=1.2.3 <2.0.0-0"`, `">=0.2.3 <0.3.0-0"`, `">=0.0.3 <0.0.4-0"`, `">=1.2.3-beta.2 <2.0.0-0"`, `">=0.0.3-beta <0.0.4-0"`, `">=1.2.0 <2.0.0-0"`, `"<0.1.0-0"`, `"<1.0.0-0"` and `">=1.2.0-0 <2.0.0-0"`

### Requirement: An x-range is read as bounds

A partial version is one to three parts joined by `.`, each `0`, digits that do not start with `0`, or the x `x`, `X` or `*`, preceded by any number of `v`, `=` and whitespace characters; with three parts, a prerelease and build metadata may follow as in a version in strict mode; in loose mode the parts and the prerelease are as in a loose version. A comparator of an optional operator and a partial version with a missing or x part is rewritten, `=` counting as no operator. With an x first part it is `<0.0.0-0`, which no version satisfies, for `<` and `>`, and any version otherwise. With no operator, `M` and `M.x` are `>=M.0.0 <M+1.0.0-0`, and `M.m` and `M.m.x` are `>=M.m.0 <M.m+1.0-0`. With an operator, the missing parts become `0`; then `>` raises the last given part by one and becomes `>=`, `<=` raises it and becomes `<`, and `>=` and `<` stay; a `<` gets `-0`. A partial version with an x part before a part that is not an x is left as it is. Then the first `*` of a comparator is removed together with the `<`, `>`, `<=`, `>=` or `=` right before it, so that `*` and `>=*` are any version. With `includePrerelease`, `-0` is added to each lower bound `>=` of these rewritings.

#### Scenario: Missing and x parts become bounds

- **WHEN** `new Range("1.2.x").range`, `new Range("1.x").range`, `new Range("2.*.*").range`, `new Range("=1.2").range`, `new Range("*").range`, `new Range("").range`, `new Range(">= vvvv1").range` and `new Range("1.2.x", { includePrerelease: true }).range` are evaluated in this order
- **THEN** they give `">=1.2.0 <1.3.0-0"`, `">=1.0.0 <2.0.0-0"`, `">=2.0.0 <3.0.0-0"`, `">=1.2.0 <1.3.0-0"`, `""`, `""`, `">=1.0.0"` and `">=1.2.0-0 <1.3.0-0"`

#### Scenario: An operator with a partial version keeps its meaning

- **WHEN** `new Range(">1.2").range`, `new Range(">1").range`, `new Range("<=1.2").range`, `new Range(">=1.2", { includePrerelease: true }).range`, `new Range("<1").range`, `new Range(">*").range`, `new Range(">=*").range` and `new Range("x.1")` are evaluated in this order
- **THEN** they give `">=1.3.0"`, `">=2.0.0"`, `"<1.3.0-0"`, `">=1.2.0-0"`, `"<1.0.0-0"`, `"<0.0.0-0"`, `""` and a thrown `TypeError` with the message `"Invalid comparator: x.1"`

### Requirement: A wildcard in a prerelease stands for every prerelease with that beginning

A comparator of a range that is an optional operator — `<`, `>`, `<=`, `>=`, `=`, `~`, `~>` or `^` — and a version whose prerelease ends with `*`, alone as in `1.2.3-*` or after identifiers as in `1.2.3-beta.*`, is rewritten before the other rewritings of a comparator. The version is written with any number of `v`, `=` and whitespace characters, its three numbers joined by `.`, `-`, and any number of prerelease identifiers, each followed by `.`, before the `*`; in loose mode its numbers and its identifiers of digits may start with `0`, and the `-` is needed as in strict mode. The lowest version that it stands for has `0` in place of the `*`, as `1.2.3-0` and `1.2.3-beta.0`. The first version past it is `1.2.3` when the `*` is alone, and otherwise the version without `.*` in which the last identifier is raised, one of digits by one and any other by a `-` at its end, as `1.2.3-rc.2` for `1.2.3-rc.1.*` and `1.2.3-beta-` for `1.2.3-beta.*`. With `=` or no operator, the comparator becomes `>=` with the lowest version and `<` with the first version past; `>=` and `<` stay, with the lowest version; `>` becomes `>=` and `<=` becomes `<`, with the first version past; and `~`, `~>` and `^` stay, with the lowest version, and are then rewritten as a tilde range and a caret range are. So `1.2.3-beta.*` admits neither `1.2.3-beta` nor `1.2.3`. `includePrerelease` changes none of these bounds. A part of two versions joined by ` - ` is no hyphen range when one of them has such a wildcard.

#### Scenario: A wildcard after identifiers stands for what follows them

- **WHEN** after `const r = new Range("2.0.0-beta.*");`, `r.range`, `r.test("2.0.0-beta.1")`, `r.test("2.0.0-beta.10.hotfix")`, `r.test("2.0.0-beta.x")`, `r.test("2.0.0-alpha.9")` and `r.test("2.0.0-rc.1")` are evaluated in this order
- **THEN** they give `">=2.0.0-beta.0 <2.0.0-beta-"`, `true`, `true`, `true`, `false` and `false`

#### Scenario: The beginning itself and the release are not in a wildcard

- **WHEN** after `const r = new Range("2.0.0-beta.*");`, `r.test("2.0.0-beta")`, `r.test("2.0.0")`, `r.test("2.0.1-beta.1")`, `r.test("2.0.0-beta2")` and `r.test("2.0.0-betamax.1")` are evaluated in this order
- **THEN** they give `false`, `false`, `false`, `false` and `false`

#### Scenario: A wildcard alone stands for every prerelease of a version

- **WHEN** after `const r = new Range("2.0.0-*");`, `r.range`, `r.test("2.0.0-0")`, `r.test("2.0.0-rc.1")`, `r.test("2.0.0")` and `r.test("2.0.1-rc.1")` are evaluated in this order
- **THEN** they give `">=2.0.0-0 <2.0.0"`, `true`, `true`, `false` and `false`

#### Scenario: A beginning that ends with a number goes on to the next number

- **WHEN** after `const r = new Range("2.0.0-rc.9.*");`, `r.range`, `r.test("2.0.0-rc.9.1")`, `r.test("2.0.0-rc.9")`, `r.test("2.0.0-rc.10")` and `new Range("2.0.0-9.*").range` are evaluated in this order
- **THEN** they give `">=2.0.0-rc.9.0 <2.0.0-rc.10"`, `true`, `false`, `false` and `">=2.0.0-9.0 <2.0.0-10"`

#### Scenario: A comparison with a wildcard takes one of its ends

- **WHEN** `new Range(">=2.0.0-beta.*").range`, `new Range(">2.0.0-beta.*").range`, `new Range("<2.0.0-beta.*").range`, `new Range("<=2.0.0-beta.*").range` and `new Range("=2.0.0-beta.*").range` are evaluated in this order
- **THEN** they give `">=2.0.0-beta.0"`, `">=2.0.0-beta-"`, `"<2.0.0-beta.0"`, `"<2.0.0-beta-"` and `">=2.0.0-beta.0 <2.0.0-beta-"`

#### Scenario: A comparison with a wildcard alone ends at the release

- **WHEN** `new Range(">2.0.0-*").range`, `new Range("<=2.0.0-*").range`, `new Range("<2.0.0-*").range` and `new Range(">=2.0.0-*").range` are evaluated in this order
- **THEN** they give `">=2.0.0"`, `"<2.0.0"`, `"<2.0.0-0"` and `">=2.0.0-0"`

#### Scenario: A caret or a tilde starts at the lowest version of a wildcard

- **WHEN** `new Range("^2.1.0-beta.*").range`, `new Range("~2.1.0-beta.*").range`, `new Range("~>2.1.0-*").range`, `new Range("^0.0.3-*").range` and `new Range("^2.1.0-beta.*").test("2.4.0")` are evaluated in this order
- **THEN** they give `">=2.1.0-beta.0 <3.0.0-0"`, `">=2.1.0-beta.0 <2.2.0-0"`, `">=2.1.0-0 <2.2.0-0"`, `">=0.0.3-0 <0.0.4-0"` and `true`

#### Scenario: A wildcard stands beside other comparators

- **WHEN** `new Range("2.0.0-beta.* >=2.0.0-beta.4").range`, `new Range("2.0.0-beta.*||^2.0.0").range`, `new Range("2.0.0-beta.* >=2.0.0-beta.4").test("2.0.0-beta.3")` and `new Range("2.0.0-beta.*||^2.0.0").test("2.3.0")` are evaluated in this order
- **THEN** they give `">=2.0.0-beta.0 <2.0.0-beta- >=2.0.0-beta.4"`, `">=2.0.0-beta.0 <2.0.0-beta-||>=2.0.0 <3.0.0-0"`, `false` and `true`

#### Scenario: Whitespace and a prefix before a wildcard version are left out

- **WHEN** `new Range(">= 2.0.0-beta.* < 3").range`, `new Range("v2.0.0-beta.*").range` and `new Range("^ v2.0.0-*").range` are evaluated in this order
- **THEN** they give `">=2.0.0-beta.0 <3.0.0-0"`, `">=2.0.0-beta.0 <2.0.0-beta-"` and `">=2.0.0-0 <3.0.0-0"`

#### Scenario: A loose wildcard version may have zeros before its numbers

- **WHEN** `new Range("02.0.0-rc.01.*", true).range`, `new Range("02.0.0-rc.01.*")` and `new Range("2.0.0beta.*", true)` are evaluated in this order
- **THEN** they give `">=2.0.0-rc.1.0 <2.0.0-rc.2"`, a thrown `TypeError` with the message `"Invalid comparator: 02.0.0-rc.01."` and a thrown `TypeError` with the message `"Invalid SemVer Range: 2.0.0beta.*"`

#### Scenario: A wildcard elsewhere in a version does not stand for prereleases

- **WHEN** `new Range("2.0-beta.*")`, `new Range("2.0.0-*.1")` and `new Range("2.0.0-beta.* - 2.0.0")` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the message `"Invalid comparator: 2.0-beta."`, a thrown `TypeError` with the message `"Invalid comparator: 2.0.0-.1"` and a thrown `TypeError` with the message `"Invalid comparator: -"`

#### Scenario: The bounds of a wildcard are the same with every prerelease admitted

- **WHEN** after `const options = { includePrerelease: true };`, `new Range("2.0.0-beta.*", options).range`, `new Range("^2.0.0-beta.*", options).range`, `new Range(">2.0.0-*", options).range` and `new Range(">=2.0.0-beta.*", options).test("2.1.0-alpha.1")` are evaluated in this order
- **THEN** they give `">=2.0.0-beta.0 <2.0.0-beta-"`, `">=2.0.0-beta.0 <3.0.0-0"`, `">=2.0.0"` and `true`

#### Scenario: The functions on ranges read a wildcard

- **WHEN** after `const versions = ["2.0.0-alpha.7", "2.0.0-beta.2", "2.0.0-beta.10", "2.0.0-rc.1"];`, `maxSatisfying(versions, "2.0.0-beta.*")`, `minVersion("2.0.0-beta.*").version`, `subset("2.0.0-beta.*", "2.0.0-*")`, `intersects("2.0.0-beta.*", "2.0.0-rc.*")` and `gtr("2.0.0-rc.1", "2.0.0-beta.*")` are evaluated in this order
- **THEN** they give `"2.0.0-beta.10"`, `"2.0.0-beta.0"`, `true`, `false` and `true`

### Requirement: Sets that admit nothing or everything are simplified

In a set, a comparator `>=0.0.0`, or `>=0.0.0-0` with `includePrerelease`, is any version; comparators with the same `value` are kept once, at the place of the first; a comparator of any version is dropped when the set has others; and a set that holds `<0.0.0-0`, once each of its texts has been read, is that comparator alone. In a range of more than one set, the sets whose first comparator is `<0.0.0-0` are dropped, except that the first set is kept when all are; and when one of the sets left is the single comparator of any version, the range is that set alone.

#### Scenario: Sets of nothing and of everything are simplified

- **WHEN** `new Range("1.2.3 1.2.3 >=1.0.0").range`, `new Range(">=0.0.0").range`, `new Range("* 1.2.3").range`, `new Range("<0.0.0-0 1.2.3").range`, `new Range("1.2.3 || <0.0.0-0").range`, `new Range("<x <* || >* 2.x").range` and `new Range(">x 2.x || * || <x").range` are evaluated in this order
- **THEN** they give `"1.2.3 >=1.0.0"`, `""`, `"1.2.3"`, `"<0.0.0-0"`, `"1.2.3"`, `"<0.0.0-0"` and `""`

### Requirement: A range tests a version

`r.test(version)` returns `false` for a falsy version and for a text that `SemVer` does not read with the options of `r`. Otherwise it returns `true` when, for some set of `r`, every comparator tests the version true and, unless `includePrerelease` is set, either the version has no prerelease or a comparator of the set has a version with a prerelease and with the same major, minor and patch numbers as the version.

#### Scenario: A version within the bounds of a set satisfies it

- **WHEN** after `const r = new Range(">=1.2.3 <2.0.0 || 3.x");`, `r.test("1.5.0")`, `r.test("2.0.0")`, `r.test("3.1.0")`, `r.test("not a version")` and `r.test("")` are evaluated in this order
- **THEN** they give `true`, `false`, `true`, `false` and `false`

#### Scenario: A prerelease satisfies only a set that names its version

- **WHEN** `new Range(">=1.2.3-alpha <1.3.0").test("1.2.3-beta")`, `new Range(">=1.2.3-alpha <1.3.0").test("1.2.4-beta")`, `new Range("*").test("1.0.0-0")`, `new Range("*", { includePrerelease: true }).test("1.0.0-0")` and `new Range("^1.2.3-beta").test(new SemVer("1.2.3-rc.1"))` are evaluated in this order
- **THEN** they give `true`, `false`, `false`, `true` and `true`

### Requirement: A range is made from a range or a comparator, and its sets are cached

`new Range(range, options)` with a `Range` returns it when its `loose`, `includePrerelease`, `ignoreCase` and `includeBuild` equal the four flags of the options, and otherwise reads its `raw` with the options. With a `Comparator` it makes a range whose `raw` is the `value` of the comparator and whose `set` is `[[comparator]]`; that range has no `options`, `loose`, `includePrerelease`, `ignoreCase` or `includeBuild`, and its `test` of a version with a prerelease throws a `TypeError`, as reading `includePrerelease` of `undefined` throws. The sets read from a part of a text are kept in a cache of the 1000 parts, each with the four flags, read last, so that two ranges with the same part and the same flags share the same array of comparators.

#### Scenario: A range or a comparator becomes a range

- **WHEN** after `const loose = new Range("1.2.3", { loose: true }); const c = new Comparator(">=1.2.3");`, `new Range(loose, true) === loose`, `new Range(loose) === loose`, `new Range(c).raw`, `new Range(c).set[0][0] === c`, `new Range("1.0.0").set[0] === new Range("1.0.0").set[0]` and `new Range("1.0.0").set[0] === new Range("1.0.0", { includePrerelease: true }).set[0]` are evaluated in this order
- **THEN** they give `true`, `false`, `">=1.2.3"`, `true`, `true` and `false`

#### Scenario: A range made from a comparator has no options

- **WHEN** after `const c = new Comparator(">=1.2.3");`, `new Range(c).options`, `new Range(c).test("1.2.4")` and `new Range(c).test("1.2.4-1")` are evaluated in this order
- **THEN** they give `undefined`, `true` and a thrown `TypeError` with the message `"Cannot read properties of undefined (reading 'includePrerelease')"`

#### Scenario: Ranges that read the case in two ways do not share their sets

- **WHEN** after `const options = { ignoreCase: true }; const r = new Range("1.2.3-RC", options);`, `new Range("1.2.3-RC").set[0] === r.set[0]`, `new Range(r, options) === r`, `new Range(new Range("1.2.3-RC"), options).test("1.2.3-rc")` and `new Range(r).test("1.2.3-rc")` are evaluated in this order
- **THEN** they give `false`, `true`, `true` and `false`

#### Scenario: Ranges with and without build metadata do not share their sets

- **WHEN** after `const options = { includeBuild: true }; const r = new Range("1.2.3+7", options);`, `new Range("1.2.3+7").set[0] === r.set[0]`, `new Range(r, options) === r`, `new Range(new Range("1.2.3+7"), options).range` and `new Range(r).range` are evaluated in this order
- **THEN** they give `false`, `true`, `"1.2.3+7"` and `"1.2.3"`

### Requirement: Two comparators intersect

`c.intersects(other, options)` throws a `TypeError` with the message `a Comparator is required` when `other` is not a `Comparator`. When `c` has no operator, it returns `true` when `c` is any version, and otherwise whether `new Range(other.value, options)` tests the `value` of `c`; when only `other` has no operator, the same holds the other way round. With an operator on both, it returns `false` when, with `includePrerelease`, either `value` is `<0.0.0-0`, or, without it, either `value` starts with `<0.0.0`; then `true` when both operators start with `>` or both with `<`; `true` when the two versions are the same and both operators hold `=`; `true` when the version of the one whose operator starts with `>` is lower than that of the one whose operator starts with `<`; and `false` otherwise.

#### Scenario: Comparators intersect when their bounds overlap

- **WHEN** `new Comparator(">1.0.0").intersects(new Comparator("<2.0.0"))`, `new Comparator(">=2.0.0").intersects(new Comparator("<1.0.0"))`, `new Comparator(">=1.0.0").intersects(new Comparator("<=1.0.0"))`, `new Comparator(">1.0.0").intersects(new Comparator("<=1.0.0"))`, `new Comparator(">1.0.0").intersects(new Comparator(">2.0.0"))`, `new Comparator("1.2.3").intersects(new Comparator(">=1.0.0"))` and `new Comparator("").intersects(new Comparator("<0.0.1"))` are evaluated in this order
- **THEN** they give `true`, `false`, `true`, `false`, `true`, `true` and `true`

#### Scenario: A comparator below zero intersects nothing

- **WHEN** `new Comparator("<0.0.0-beta").intersects(new Comparator(">=0.0.0-alpha"))`, `new Comparator("<0.0.0-beta").intersects(new Comparator(">=0.0.0-alpha"), { includePrerelease: true })` and `new Comparator(">=1.2.3").intersects("1.2.3")` are evaluated in this order
- **THEN** they give `false`, `true` and a thrown `TypeError` with the message `"a Comparator is required"`

### Requirement: Two ranges intersect

`r.intersects(other, options)` throws a `TypeError` with the message `a Range is required` when `other` is not a `Range`. It returns `true` when a set of `r` and a set of `other` can each be satisfied, which is when every two comparators of the set intersect, and every comparator of the one intersects every comparator of the other, with the options.

#### Scenario: Ranges intersect when two of their sets do

- **WHEN** `new Range("^1.2.0").intersects(new Range(">=1.5.0 <3.0.0"))`, `new Range("<1.0.0").intersects(new Range(">=2.0.0"))`, `new Range(">2 <1").intersects(new Range("*"))`, `new Range("1.x || 3.x").intersects(new Range("3.1.0"))` and `new Range("1.0.0").intersects(">=1.0.0")` are evaluated in this order
- **THEN** they give `true`, `false`, `false`, `true` and a thrown `TypeError` with the message `"a Range is required"`

### Requirement: A version satisfies a range

`satisfies(version, range, options)` of `semver/functions/satisfies` returns `new Range(range, options).test(version)`, or `false` when the range throws.

#### Scenario: A version satisfies a range or not

- **WHEN** `satisfies("1.2.3", "^1.0.0")`, `satisfies("2.0.0", "^1.0.0")`, `satisfies("1.2.4-beta", "^1.2.3")`, `satisfies("1.2.4-beta", "^1.2.3", { includePrerelease: true })` and `satisfies("1.2.3-beta.2", "^1.2.3-beta.1")` are evaluated in this order
- **THEN** they give `true`, `false`, `false`, `true` and `true`

#### Scenario: A range that cannot be read is never satisfied

- **WHEN** `satisfies("1.2.3", "blerg")`, `satisfies(undefined, "*")` and `satisfies("1.2.3", "v".repeat(1000))` are evaluated in this order
- **THEN** they give `false`, `false` and `false`

### Requirement: A range is validated

`validRange(range, options)` of `semver/ranges/valid` returns the `range` of `new Range(range, options)`, or `*` when that is empty, and `null` when the range throws.

#### Scenario: A valid range is written as its comparators

- **WHEN** `validRange("~1.2.3")`, `validRange("")`, `validRange(">=1.2.3 || x")`, `validRange("blerg")`, `validRange(">01.02.03", true)` and `validRange(">01.02.03")` are evaluated in this order
- **THEN** they give `">=1.2.3 <1.3.0-0"`, `"*"`, `"*"`, `null`, `">1.2.3"` and `null`

### Requirement: A range is written as texts of comparators

`toComparators(range, options)` of `semver/ranges/to-comparators` returns, for each set of `new Range(range, options)`, the array of the `value`s of its comparators, so a set of any version gives `[""]`; a range that cannot be read throws.

#### Scenario: Each set is written as its comparators

- **WHEN** `toComparators("1.2.x || 2.x")`, `toComparators("1.0.0 - 2.0.0")`, `toComparators("*")` and `toComparators("blerg")` are evaluated in this order
- **THEN** they give `[[">=1.2.0", "<1.3.0-0"], [">=2.0.0", "<3.0.0-0"]]`, `[[">=1.0.0", "<=2.0.0"]]`, `[[""]]` and a thrown `TypeError` with the message `"Invalid comparator: blerg"`

### Requirement: The highest or the lowest satisfying version is found

`maxSatisfying(versions, range, options)` of `semver/ranges/max-satisfying` returns, of the versions of the array that `new Range(range, options)` tests true, the highest by `compare` with the options, as it is in the array, and the first of equal ones; it returns `null` when none does or the range throws. `minSatisfying(versions, range, options)` of `semver/ranges/min-satisfying` returns the lowest in the same way.

#### Scenario: The highest and the lowest satisfying versions are found

- **WHEN** `maxSatisfying(["1.2.3", "1.2.4", "1.3.0"], "~1.2.0")`, `minSatisfying(["1.2.3", "1.2.4", "1.3.0"], "~1.2.0")`, `maxSatisfying(["1.2.3+b", "1.2.3+a"], "1.2.3")` and `maxSatisfying(["2.0.0b1", "2.0.0"], "~2.0.0", true)` are evaluated in this order
- **THEN** they give `"1.2.4"`, `"1.2.3"`, `"1.2.3+b"` and `"2.0.0"`

#### Scenario: No satisfying version gives null

- **WHEN** `maxSatisfying(["1.0.0"], "2.x")`, `minSatisfying([], "1.x")` and `maxSatisfying(["1.0.0"], "some frogs")` are evaluated in this order
- **THEN** they give `null`, `null` and `null`

### Requirement: The lowest version of a range is found

`minVersion(range, loose)` of `semver/ranges/min-version` reads `new Range(range, loose)`, which may throw, and returns a `SemVer`: `0.0.0` when the range tests it true, and else `0.0.0-0` when the range tests that true. Otherwise the lowest version of a set is the highest of the versions that its comparators give: a comparator `=`, none or `>=` its version, a comparator `>` its version raised by one in the patch number, or, for a version with a prerelease, with the identifier `0` added to its prerelease, and `<` and `<=` none. The lowest of those over all sets is returned when the range tests it true, and `null` otherwise.

#### Scenario: The lowest version is found from the lower bounds

- **WHEN** `minVersion("^1.1.1").version`, `minVersion(">1.0.0").version`, `minVersion(">1.0.0-beta").version`, `minVersion("~1.1.1 || >=2").version`, `minVersion("<2").version`, `minVersion("<0.0.0-beta").version` and `minVersion(">=1.1.1 <2 || >=2.2.2 <2").version` are evaluated in this order
- **THEN** they give `"1.1.1"`, `"1.0.1"`, `"1.0.0-beta.0"`, `"1.1.1"`, `"0.0.0"`, `"0.0.0-0"` and `"1.1.1"`

#### Scenario: A range that admits no version gives null

- **WHEN** `minVersion(">4 <3")`, `minVersion("2.x <2.0.0")` and `minVersion("blerg")` are evaluated in this order
- **THEN** they give `null`, `null` and a thrown `TypeError` with the message `"Invalid comparator: blerg"`

### Requirement: Two ranges or comparators are tested for an intersection

`intersects(r1, r2, options)` of `semver/ranges/intersects` reads each, a text, a `Range` or a `Comparator`, as `new Range(r, options)`, which may throw, and returns `r1.intersects(r2, options)` of those.

#### Scenario: Ranges and comparators are tested for an intersection

- **WHEN** `intersects("1.x", "<1.5.0")`, `intersects(">=2.0.0", "<1.0.0")`, `intersects(new Comparator(">1.0.0"), new Comparator("<1.0.1"))`, `intersects(new Range("^1"), "1.5.0", true)` and `intersects("blerg", "*")` are evaluated in this order
- **THEN** they give `true`, `false`, `true`, `true` and a thrown `TypeError` with the message `"Invalid comparator: blerg"`

### Requirement: A version is outside a range

`outside(version, range, hilo, options)` of `semver/ranges/outside` reads `new SemVer(version, options)` and `new Range(range, options)`, which may throw; any `hilo` other than `>` and `<` throws a `TypeError` with the message `Must provide a hilo val of "<" or ">"`. With `>` it tells whether the version is above the range: a version that satisfies the range gives `false`; otherwise, in each set, with a comparator of any version read as `>=0.0.0`, take the comparator with the highest version and the one with the lowest, the first of equal ones; the result is `false` when the highest has the operator `>` or `>=`, when the lowest has the operator none or `>` and the version is at most its version, or when the lowest has the operator `>=` and the version is below it; and `true` when no set gives `false`. With `<` it tells whether the version is below the range, by the same rule with each direction turned around.

#### Scenario: A version above every version of a range is outside it

- **WHEN** `outside("2.0.0", "^1.0.0", ">")`, `outside("1.5.0", "^1.0.0", ">")`, `outside("3.0.0", ">=1.0.0", ">")`, `outside("1.0.0", "<1.0.0", ">")` and `outside("2.0.0", "<1.0.0 || >=3.0.0", ">")` are evaluated in this order
- **THEN** they give `true`, `false`, `false`, `true` and `false`

#### Scenario: A version below every version of a range is outside it

- **WHEN** `outside("0.9.0", "^1.0.0", "<")`, `outside("1.0.0", "^1.0.0", "<")`, `outside("0.0.1", "1.x || >=2.0.0", "<")` and `outside("1.2.3", ">1.5.0", "blerg")` are evaluated in this order
- **THEN** they give `true`, `false`, `true` and a thrown `TypeError` with the message `"Must provide a hilo val of \"<\" or \">\""`

### Requirement: A version is higher or lower than a range

`gtr(version, range, options)` of `semver/ranges/gtr` returns `outside(version, range, ">", options)`, and `ltr(version, range, options)` of `semver/ranges/ltr` returns `outside(version, range, "<", options)`.

#### Scenario: A version is higher or lower than every version of a range

- **WHEN** `gtr("2.0.0", "^1.0.0")`, `gtr("1.0.0", "^1.0.0")`, `ltr("0.9.0", "^1.0.0")` and `ltr("2.0.0", "^1.0.0")` are evaluated in this order
- **THEN** they give `true`, `false`, `true` and `false`

### Requirement: A range is simplified for a list of versions

`simplifyRange(versions, range, options)` of `semver/ranges/simplify` sorts the array of versions in place by `compare` with the options, and finds the runs of versions next to each other in that order that satisfy the range with the options. A run that ends at the last version is written `*` when it starts at the first, and `>=` its first version otherwise; another run is written as its version when it has one, `<=` its last version when it starts at the first, and its first and last versions joined by ` - ` otherwise; the runs are joined by ` || `. That text is returned when it is shorter than the range, which is the `raw` of a `Range` and otherwise the range written by `String`; else the range is returned as it was given.

#### Scenario: Runs of satisfying versions are written as bounds

- **WHEN** after `const versions = ["1.0.0", "1.0.1", "1.0.2", "1.1.0", "2.0.0", "2.1.0", "3.0.0"];`, `simplifyRange(versions, "1.0.0 || 1.0.1 || 1.0.2")`, `simplifyRange(versions, "1.1.0 || 2.0.0 || 2.1.0")`, `simplifyRange(versions, "2.x || 3.x")`, `simplifyRange(versions, "1 || 2 || 3")`, `simplifyRange(versions, ">=2.0.0 <2.1.0")` and `simplifyRange(versions, new Range("1.0.0 || 1.0.1 || 1.0.2"))` are evaluated in this order
- **THEN** they give `"<=1.0.2"`, `"1.1.0 - 2.1.0"`, `">=2.0.0"`, `"*"`, `"2.0.0"` and `"<=1.0.2"`

#### Scenario: A text that is not shorter keeps the range

- **WHEN** after `const versions = ["2.0.0", "1.0.0", "3.0.0"];`, `simplifyRange(versions, "1.x")`, `simplifyRange(versions, "1.0.0 || 3.0.0")` and `versions` are evaluated in this order
- **THEN** they give `"1.x"`, `"1.0.0 || 3.0.0"` and `["1.0.0", "2.0.0", "3.0.0"]`

### Requirement: A range is a subset of another

`subset(sub, dom, options)` of `semver/ranges/subset` returns `true` when `sub` and `dom` are the same value. Otherwise it reads both as `new Range(r, options)`, which may throw, and compares each set of `sub` with each set of `dom` in turn; a comparison gives `true`, `false` or nothing. A set of `sub` passes when one of its comparisons gives `true`; the result is `false` when a set does not pass and some comparison so far, of this set or of one before it, gave other than nothing, and `true` otherwise. A comparison of a set S of `sub` with a set D of `dom` gives `true` when they are the same array. When S is only any version, it gives `true` when D is too, and else S is read as `>=0.0.0-0` with `includePrerelease` and as `>=0.0.0` without; then, when D is only any version, it gives `true` with `includePrerelease`, and else D is read as `>=0.0.0`. Of S, the lower bound is the comparator `>` or `>=` with the highest version, and the upper bound the comparator `<` or `<=` with the lowest version, a `>` or `<` before a `>=` or `<=` with the same version; versions compare by `compare` with the options. The comparison gives nothing when S has comparators without an operator with two different versions, when the lower bound is above the upper bound, and when they have the same version and are not `>=` and `<=`. When S has one comparator without an operator, it gives nothing when that version does not satisfy the text of the lower bound or of the upper bound, `true` when it satisfies the text of each comparator of D, and `false` otherwise. Else it gives `false` when a comparator of D is `>` or `>=` and tighter than the lower bound, with a higher version or the same version as `>` against `>=`; when the lower bound is `>=` and a comparator of D that is not `>` or `>=` does not test its version true; the same two with `<` and `<=` against the upper bound, with a lower version or the same version as `<` against `<=`; when a comparator of D has no operator and S has a bound, unless both bounds have the same version; when S has a lower bound and no upper bound and D has a `<` or `<=`; and when S has an upper bound and no lower bound and D has a `>` or `>=`. Without `includePrerelease`, it also gives `false` when the version of the lower bound has a prerelease, or that of the upper bound has one other than the bound `<` with the prerelease `0` alone, and no comparator of D has a version with a prerelease and the same major, minor and patch numbers. Otherwise it gives `true`.

#### Scenario: A range within another is a subset

- **WHEN** after `const r = new Range("^1");`, `subset("1.2.3", "1.x")`, `subset("^1.2.3", "*")`, `subset("1 || 2 || 3", ">=1.0.0")`, `subset(">2 <1", "3")`, `subset(">=1.0.0", "1.0.0")`, `subset(">=1", "^2 || ^3 || ^4")` and `[subset(r, "^1"), subset("^1", r), subset(r, r)]` are evaluated in this order
- **THEN** they give `true`, `true`, `true`, `true`, `false`, `false` and `[true, true, true]`

#### Scenario: A set is a subset of one set of the other range

- **WHEN** `subset("^2 || ^3", "^2 || ^3 || ^4")`, `subset("1.x", ">=1.0.0 <1.5.0 || >=1.5.0 <2.0.0-0")` and `subset(">=1.0.0 <=1.0.0 || 2.0.0", "1.0.0 || 2.0.0")` are evaluated in this order
- **THEN** they give `true`, `false` and `true`

#### Scenario: Prereleases are admitted only where a range names them

- **WHEN** `subset("^1.2.3-pre.0", "1.x")`, `subset("^1.2.3-pre.0", "1.x", { includePrerelease: true })`, `subset("^1.2.3-pre.0", ">=1.2.3-pre.0")`, `subset("*", ">=0.0.0")` and `subset("*", ">=0.0.0", { includePrerelease: true })` are evaluated in this order
- **THEN** they give `false`, `true`, `true`, `true` and `false`

### Requirement: A version is left out of a range

In a part of a range, `!=` followed by a partial version, as an x-range has it, leaves that version, or each version of a partial one, out of the part. It stands at the start of the part or after a whitespace character, and ends at the next one or at the end of the part. Each such text is taken out of the part, and the rest is read into a set as the requirements above say, a rest of nothing as any version. Then, for each of them in the order in which they are written, each set of the part becomes two in its place: the first has the comparators that `<` with the partial version is read into beside its own, and the second those of `>`. Of the comparators of such a set, one without an operator stays alone when there is one; otherwise its lower bound stays, the comparator `>` or `>=` with the highest version, and after it its upper bound, the comparator `<` or `<=` with the lowest version, a `>` or `<` before a `>=` or `<=` with the same version. A set that no version meets is dropped: one whose comparator without an operator does not have a version that all its comparators test true, and one whose lower bound is above its upper bound or has the same version, unless they are `>=` and `<=`. When no set is left, the part is `<0.0.0-0`. So `^1.0.0 !=1.2.3` is `>=1.0.0 <1.2.3||>1.2.3 <2.0.0-0`. A prerelease that is left out is named by the bounds beside it, as any comparator names a prerelease. Any other text that starts with `!=` is not a comparator, and `new Comparator` reads none that does. The sets of a part with `!=` are not kept in the cache.

#### Scenario: A version between two bounds is left out

- **WHEN** after `const r = new Range("^1.0.0 !=1.2.3");`, `r.range`, `r.test("1.2.3")`, `r.test("1.2.2")`, `r.test("1.2.4")` and `r.test("2.0.0")` are evaluated in this order
- **THEN** they give `">=1.0.0 <1.2.3||>1.2.3 <2.0.0-0"`, `false`, `true`, `true` and `false`

#### Scenario: An exclusion alone admits every other version

- **WHEN** `new Range("!=1.2.3").range`, `new Range("* !=1.2.3").range`, `satisfies("0.0.1", "!=1.2.3")` and `satisfies("1.2.3", "!=1.2.3")` are evaluated in this order
- **THEN** they give `"<1.2.3||>1.2.3"`, `"<1.2.3||>1.2.3"`, `true` and `false`

#### Scenario: Several versions are left out of one part

- **WHEN** `new Range(">=1.0.0 !=1.4.0 !=1.2.3").range`, `new Range("!=1.4.0 >=1.0.0 !=1.2.3 <2.0.0").range` and `new Range(">=1.0.0 !=1.2.3 !=1.2.3").range` are evaluated in this order
- **THEN** they give `">=1.0.0 <1.2.3||>1.2.3 <1.4.0||>1.4.0"`, `">=1.0.0 <1.2.3||>1.2.3 <1.4.0||>1.4.0 <2.0.0"` and `">=1.0.0 <1.2.3||>1.2.3"`

#### Scenario: A partial version leaves out each of its versions

- **WHEN** `new Range("^1.0.0 !=1.2.x").range`, `new Range("!=1").range`, `new Range("^1.0.0 !=1.2 !=1.2.3").range` and `satisfies("1.2.9", "^1.0.0 !=1.2")` are evaluated in this order
- **THEN** they give `">=1.0.0 <1.2.0-0||>=1.3.0 <2.0.0-0"`, `"<1.0.0-0||>=2.0.0"`, `">=1.0.0 <1.2.0-0||>=1.3.0 <2.0.0-0"` and `false`

#### Scenario: A version that a part does not admit changes nothing in it

- **WHEN** `new Range("^1.0.0 !=3.0.0").range`, `new Range("1.5.0 !=1.2.3").range` and `new Range("<1.0.0 !=1.0.0").range` are evaluated in this order
- **THEN** they give `">=1.0.0 <2.0.0-0"`, `"1.5.0"` and `"<1.0.0"`

#### Scenario: A version left out at a bound takes the bound with it

- **WHEN** `new Range(">=1.0.0 !=1.0.0").range`, `new Range("<=2.0.0 !=2.0.0").range` and `new Range("1.2.x !=1.2.0").range` are evaluated in this order
- **THEN** they give `">1.0.0"`, `"<2.0.0"` and `">1.2.0 <1.3.0-0"`

#### Scenario: A part with every version left out admits nothing

- **WHEN** `new Range("1.2.3 !=1.2.3").range`, `new Range("^1.0.0 !=1").range`, `new Range("!=*").range` and `new Range("1.2.3 !=1.2.3 || 2.0.0").range` are evaluated in this order
- **THEN** they give `"<0.0.0-0"`, `"<0.0.0-0"`, `"<0.0.0-0"` and `"2.0.0"`

#### Scenario: A version left out of one part stays in another

- **WHEN** after `const r = new Range("^1.0.0 !=1.2.3 || 1.2.3");`, `r.range`, `r.test("1.2.3")` and `r.set.length` are evaluated in this order
- **THEN** they give `">=1.0.0 <1.2.3||>1.2.3 <2.0.0-0||1.2.3"`, `true` and `3`

#### Scenario: An exclusion stands beside a hyphen range

- **WHEN** `new Range("1.0.0 - 2.0.0 !=1.5.0").range` and `new Range("!=1.5.0 1.0.0 - 2.0.0").range` are evaluated in this order
- **THEN** they give `">=1.0.0 <1.5.0||>1.5.0 <=2.0.0"` and `">=1.0.0 <1.5.0||>1.5.0 <=2.0.0"`

#### Scenario: Whitespace, a prefix and build metadata after an exclusion are left out

- **WHEN** `new Range("^1.0.0 != 1.2.3").range`, `new Range("^1.0.0 !=v1.2.3+build").range` and `new Range("^1.0.0 !=01.2.3", true).range` are evaluated in this order
- **THEN** they give `">=1.0.0 <1.2.3||>1.2.3 <2.0.0-0"`, `">=1.0.0 <1.2.3||>1.2.3 <2.0.0-0"` and `">=1.0.0 <1.2.3||>1.2.3 <2.0.0-0"`

#### Scenario: A prerelease is left out

- **WHEN** after `const r = new Range(">=2.0.0-beta.1 !=2.0.0-beta.3");`, `r.range`, `r.test("2.0.0-beta.3")`, `r.test("2.0.0-beta.4")` and `new Range(">=1.0.0 !=1.2.3-beta").test("1.2.3-rc")` are evaluated in this order
- **THEN** they give `">=2.0.0-beta.1 <2.0.0-beta.3||>2.0.0-beta.3"`, `false`, `true` and `true`

#### Scenario: A version is left out where every prerelease is admitted

- **WHEN** after `const options = { includePrerelease: true };`, `new Range("!=1.2.3", options).range`, `new Range("!=1.2.x", options).range` and `new Range("!=1.2.x", options).test("1.2.0-rc.1")` are evaluated in this order
- **THEN** they give `"<1.2.3||>1.2.3"`, `"<1.2.0-0||>=1.3.0-0"` and `false`

#### Scenario: Another text after an exclusion operator is not read

- **WHEN** `new Range("!=blerg")`, `new Range("!=^1.2.3")`, `new Comparator("!=1.2.3")` and `new Range("^1.0.0 !=blerg", true).range` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the message `"Invalid comparator: !=blerg"`, a thrown `TypeError` with the message `"Invalid comparator: !=^1.2.3"`, a thrown `TypeError` with the message `"Invalid comparator: !=1.2.3"` and `">=1.0.0 <2.0.0-0"`

#### Scenario: The functions on ranges follow an exclusion

- **WHEN** after `const range = "^1.0.0 !=1.2.3";`, `maxSatisfying(["1.2.2", "1.2.3"], range)`, `minVersion(">=1.2.3 !=1.2.3").version`, `[gtr("1.2.3", range), ltr("1.2.3", range)]`, `[subset(range, "^1.0.0"), subset("^1.0.0", range)]` and `intersects("1.2.3", range)` are evaluated in this order
- **THEN** they give `"1.2.2"`, `"1.2.4"`, `[false, false]`, `[true, false]` and `false`

### Requirement: Comparators are joined by commas

In a part of a range, a comma between two characters that are neither whitespace nor a comma stands for one space, together with the whitespace around it, so `>= 1.2.0, < 1.2.5`, as the advisories of GitHub and the manifests of Cargo write a range, is read as `>= 1.2.0 < 1.2.5`. This is done before anything else is read in the part, and `raw` keeps the commas. Any other comma stays in the text, where no comparator is read with it.

#### Scenario: A comma joins two comparators

- **WHEN** `new Range(">= 1.2.0, < 1.2.5").range`, `new Range(">=1.2.0,<1.2.5").range`, `new Range(">=1.2.0 , <1.2.5, <1.2.4").range` and `new Range("= 0.2.0").range` are evaluated in this order
- **THEN** they give `">=1.2.0 <1.2.5"`, `">=1.2.0 <1.2.5"`, `">=1.2.0 <1.2.5 <1.2.4"` and `"0.2.0"`

#### Scenario: The commas stay in the text that a range was given

- **WHEN** after `const r = new Range(" >= 1.2.0,  < 1.2.5 ");`, `r.raw`, `String(r)` and `validRange(">= 1.2.0, < 1.2.5")` are evaluated in this order
- **THEN** they give `">= 1.2.0, < 1.2.5"`, `">=1.2.0 <1.2.5"` and `">=1.2.0 <1.2.5"`

#### Scenario: Commas stand beside bars and exclusions

- **WHEN** `new Range("^1.0.0, <1.4.0 || ^2.0.0").range`, `new Range(">=1.0.0, !=1.2.3, <2").range` and `new Range("~1.2, 1.x").range` are evaluated in this order
- **THEN** they give `">=1.0.0 <2.0.0-0 <1.4.0||>=2.0.0 <3.0.0-0"`, `">=1.0.0 <1.2.3||>1.2.3 <2.0.0-0"` and `">=1.2.0 <1.3.0-0 >=1.0.0 <2.0.0-0"`

#### Scenario: A comma without a comparator on each side is not read

- **WHEN** `new Range(",1.2.3")`, `new Range("1.2.3,")`, `new Range("1.2.3,,1.2.4")` and `validRange("1.2.3 ||, 1.2.4")` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the message `"Invalid comparator: ,1.2.3"`, a thrown `TypeError` with the message `"Invalid comparator: 1.2.3,"`, a thrown `TypeError` with the message `"Invalid comparator: 1.2.3,,1.2.4"` and `null`

#### Scenario: The functions on ranges read commas

- **WHEN** after `const range = ">= 1.2.0, < 1.2.5";`, `satisfies("1.2.4", range)`, `satisfies("1.2.5", range)`, `maxSatisfying(["1.2.0", "1.2.4", "1.2.5"], range)`, `subset("1.2.3", range)` and `intersects(range, "^1.2.4")` are evaluated in this order
- **THEN** they give `true`, `false`, `"1.2.4"`, `true` and `true`

### Requirement: The affected versions are left out of a range

`excludeAffected(versions, range, affected, options)` of `semver/ranges/exclude-affected` returns the text of a range without the affected ones of `versions`. It reads `range` and `affected` as `new Range` does with the options, and throws when that throws. The affected versions are those of `versions` that `parse` reads with the options and the range `affected` tests true. After each part of the `raw` of `range` it writes a space and `!=` followed by its `version` for each affected version that the part alone admits, in the order of `compare`, each `version` once, and before the whitespace at the end of the part; for an empty part the first of them has no space before it. A part that admits no affected version stays as it is, and so does all the rest of the text. The package exports it from its root.

#### Scenario: The affected published versions are written as exclusions

- **WHEN** after `const versions = ["1.1.0", "1.2.0", "1.2.4", "1.2.5"];`, `excludeAffected(versions, "^1.0.0", ">= 1.2.0, < 1.2.5")` and `excludeAffected(versions, "^1.0.0 <1.5.0", "= 1.2.0")` are evaluated in this order
- **THEN** they give `"^1.0.0 !=1.2.0 !=1.2.4"` and `"^1.0.0 <1.5.0 !=1.2.0"`

#### Scenario: The range that is returned admits the other versions only

- **WHEN** after `const versions = ["1.1.0", "1.2.0", "1.2.4", "1.2.5"]; const r = new Range(excludeAffected(versions, "^1.0.0", ">= 1.2.0, < 1.2.5"));`, `versions.map((version) => r.test(version))` and `maxSatisfying(["1.2.0", "1.2.4"], r)` are evaluated in this order
- **THEN** they give `[true, false, false, true]` and `null`

#### Scenario: A range that admits no affected version stays as it was written

- **WHEN** `excludeAffected(["1.1.0", "1.2.0"], "~1.1||  ^2.x", ">= 1.2.0, < 1.2.5")`, `excludeAffected([], "^1.0.0", "*")` and `excludeAffected(["1.2.0"], ">=1.0.0,<1.2.0", "1.2.0")` are evaluated in this order
- **THEN** they give `"~1.1|| ^2.x"`, `"^1.0.0"` and `">=1.0.0,<1.2.0"`

#### Scenario: Each part of a range leaves out the versions that it admits

- **WHEN** after `const versions = ["1.2.0", "2.0.0", "2.0.1", "3.0.0"];`, `excludeAffected(versions, "^1.0.0 || ^2.0.0 || ^3.0.0", "1.2.0 || ~2.0.0")` and `excludeAffected(versions, "^1.0.0||>=1.0.0 <2.0.1", "<2.0.1")` are evaluated in this order
- **THEN** they give `"^1.0.0 !=1.2.0 || ^2.0.0 !=2.0.0 !=2.0.1 || ^3.0.0"` and `"^1.0.0 !=1.2.0||>=1.0.0 <2.0.1 !=1.2.0 !=2.0.0"`

#### Scenario: Affected versions are written in their order and once

- **WHEN** `excludeAffected(["1.2.10", "v1.2.9", "blerg", "1.2.9+build", "1.2.0"], "1.x", ">=1.2.0")` and `excludeAffected([new SemVer("1.2.10"), "1.2.9"], new Range("1.x"), new Range(">=1.2.0"))` are evaluated in this order
- **THEN** they give `"1.x !=1.2.0 !=1.2.9 !=1.2.10"` and `"1.x !=1.2.9 !=1.2.10"`

#### Scenario: Affected versions are left out of a range of any version

- **WHEN** `excludeAffected(["1.2.0", "1.2.1"], "*", "~1.2.0")`, `excludeAffected(["1.2.0", "1.2.1"], "", "~1.2.0")` and `excludeAffected(["1.2.0"], "|| 1.x", "1.2.0")` are evaluated in this order
- **THEN** they give `"* !=1.2.0 !=1.2.1"`, `"!=1.2.0 !=1.2.1"` and `"!=1.2.0|| 1.x !=1.2.0"`

#### Scenario: An affected prerelease is left out where both ranges admit it

- **WHEN** after `const versions = ["2.0.0-beta.1", "2.0.0-beta.3", "2.0.0"];`, `excludeAffected(versions, ">=2.0.0-beta.1", "<2.0.0-beta.3")`, `excludeAffected(versions, "^2.0.0", "<2.0.0-beta.3")` and `excludeAffected(versions, "^2.0.0-0", "<2.0.0", { includePrerelease: true })` are evaluated in this order
- **THEN** they give `">=2.0.0-beta.1 !=2.0.0-beta.1"`, `"^2.0.0"` and `"^2.0.0-0 !=2.0.0-beta.1 !=2.0.0-beta.3"`

#### Scenario: A range that cannot be read throws

- **WHEN** `excludeAffected(["1.2.0"], "blerg", "1.2.0")`, `excludeAffected(["1.2.0"], "^1.0.0", "blerg")` and `excludeAffected(["=1.2.0"], "^1.0.0", "1.2.0", true)` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the message `"Invalid comparator: blerg"`, a thrown `TypeError` with the message `"Invalid comparator: blerg"` and `"^1.0.0 !=1.2.0"`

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

### Requirement: The channel of a version is read

`channel(version, options)` of `semver/functions/channel` reads a version as `parse` does and returns the name of its channel: the identifiers of its prerelease before the first one made of digits only, joined by `.`, however large the number of those digits is. It returns `null` when there is no identifier before that one, when the version has no prerelease, and when `parse` gives `null`. The package exports it from its root.

#### Scenario: A channel is named by what stands before the first number

- **WHEN** `channel("2.0.0-beta.3")`, `channel("2.0.0-beta")`, `channel("2.0.0-beta.3.hotfix")`, `channel("2.0.0-alpha.beta.2")` and `channel("2.0.0-beta3.1")` are evaluated in this order
- **THEN** they give `"beta"`, `"beta"`, `"beta"`, `"alpha.beta"` and `"beta3"`

#### Scenario: A version without a name in its prerelease has no channel

- **WHEN** `channel("2.0.0")`, `channel("2.0.0-0")`, `channel("2.0.0-3.beta")` and `channel("blerg")` are evaluated in this order
- **THEN** they give `null`, `null`, `null` and `null`

#### Scenario: A timestamp longer than a safe integer ends the name of a channel

- **WHEN** `channel("2.0.0-nightly.20261220093015123456")` and `channel("2.0.0-20261220093015123456.nightly")` are evaluated in this order
- **THEN** they give `"nightly"` and `null`

#### Scenario: A channel is read from a SemVer or with the options

- **WHEN** `channel(new SemVer("2.0.0-beta.3"))`, `channel("=2.0.0-beta.3")` and `channel("=2.0.0-beta.3", { loose: true })` are evaluated in this order
- **THEN** they give `"beta"`, `null` and `"beta"`

### Requirement: The range that follows a channel is written

`channelRange(version, options)` of `semver/ranges/channel-range` reads a version as `parse` does and returns, as a text, the range that whoever has that version installed follows, or `null` when `parse` gives `null`. For a version without a prerelease it is `^` followed by its three numbers. For any other it has two parts joined by ` || `. The first is `>=` followed by `version`, a space, and the three numbers followed by `-`, the channel of the version and `.*`, or by `-*` when it has no channel; the second is the three numbers. So a channel is followed to the release of its version and no further, and a range of `2.0.0-beta` admits the numbered prereleases of `beta` and not `2.0.0-beta` itself. The package exports it from its root.

#### Scenario: A prerelease follows its channel to the release

- **WHEN** `channelRange("2.0.0-beta.3")`, `channelRange("2.0.0-alpha.beta.2.hotfix")`, `channelRange("2.0.0-beta")` and `channelRange("2.0.0-beta.3+build.5")` are evaluated in this order
- **THEN** they give `">=2.0.0-beta.3 2.0.0-beta.* || 2.0.0"`, `">=2.0.0-alpha.beta.2.hotfix 2.0.0-alpha.beta.* || 2.0.0"`, `">=2.0.0-beta 2.0.0-beta.* || 2.0.0"` and `">=2.0.0-beta.3 2.0.0-beta.* || 2.0.0"`

#### Scenario: A release follows the versions that a caret allows

- **WHEN** `channelRange("2.1.0")`, `channelRange("0.3.1+build")` and `channelRange("v2.1.0")` are evaluated in this order
- **THEN** they give `"^2.1.0"`, `"^0.3.1"` and `"^2.1.0"`

#### Scenario: A prerelease without a channel follows every prerelease

- **WHEN** `channelRange("2.0.0-5")` and `satisfies("2.0.0-rc.1", channelRange("2.0.0-5"))` are evaluated in this order
- **THEN** they give `">=2.0.0-5 2.0.0-* || 2.0.0"` and `true`

#### Scenario: The range of a channel admits its later versions and the release

- **WHEN** after `const r = new Range(channelRange("2.0.0-beta.3"));`, `["2.0.0-beta.3", "2.0.0-beta.10", "2.0.0"].map((version) => r.test(version))` and `["2.0.0-beta.2", "2.0.0-alpha.9", "2.0.0-nightly.5", "2.0.0-rc.1", "2.0.1", "2.0.1-beta.4"].map((version) => r.test(version))` are evaluated in this order
- **THEN** they give `[true, true, true]` and `[false, false, false, false, false, false]`

#### Scenario: A channel without a number is followed from its first number

- **WHEN** after `const r = new Range(channelRange("2.0.0-beta"));`, `r.test("2.0.0-beta")`, `r.test("2.0.0-beta.0")` and `r.test("2.0.0")` are evaluated in this order
- **THEN** they give `false`, `true` and `true`

#### Scenario: A version that cannot be read has no range to follow

- **WHEN** `channelRange("blerg")`, `channelRange("=2.0.0-beta.3")` and `channelRange("=2.0.0-beta.3", true)` are evaluated in this order
- **THEN** they give `null`, `null` and `">=2.0.0-beta.3 2.0.0-beta.* || 2.0.0"`

### Requirement: The newest version of a channel is found

`newestInChannel(versions, version, options)` of `semver/ranges/newest-in-channel` returns what `maxSatisfying` gives for `versions`, the range that `channelRange` writes for `version`, and the options: the highest of `versions` that whoever has `version` installed should get, as it stands in the array, or `null` when there is none. It returns `null` when `channelRange` gives `null`. The package exports it from its root.

#### Scenario: The highest prerelease of the channel is found

- **WHEN** after `const versions = ["2.0.0-beta.2", "2.0.0-beta.10", "2.0.0-beta.9", "2.0.0-rc.1", "2.1.0-beta.1"];`, `newestInChannel(versions, "2.0.0-beta.3")`, `newestInChannel(versions, "2.0.0-rc.0")` and `newestInChannel(versions, "2.1.0-beta.0")` are evaluated in this order
- **THEN** they give `"2.0.0-beta.10"`, `"2.0.0-rc.1"` and `"2.1.0-beta.1"`

#### Scenario: The release is newer than each prerelease of its channel

- **WHEN** `newestInChannel(["2.0.0-beta.10", "2.0.0", "2.0.1"], "2.0.0-beta.3")` and `newestInChannel(["2.0.0", "2.0.1", "2.4.0", "2.5.0-beta.1", "3.0.0"], "2.0.0")` are evaluated in this order
- **THEN** they give `"2.0.0"` and `"2.4.0"`

#### Scenario: Nothing newer in a channel gives null

- **WHEN** `newestInChannel(["2.0.0-beta.1", "2.0.0-rc.1"], "2.0.0-beta.3")`, `newestInChannel([], "2.0.0")` and `newestInChannel(["2.0.0"], "blerg")` are evaluated in this order
- **THEN** they give `null`, `null` and `null`

#### Scenario: The newest version stands as the list has it

- **WHEN** `newestInChannel(["v2.0.0-beta.4", "blerg"], "2.0.0-beta.3")`, `newestInChannel([new SemVer("2.0.0-beta.4")], "2.0.0-beta.3").raw` and `newestInChannel(["=2.0.0-beta.4"], "2.0.0-beta.3", { loose: true })` are evaluated in this order
- **THEN** they give `"v2.0.0-beta.4"`, `"2.0.0-beta.4"` and `"=2.0.0-beta.4"`

### Requirement: The next free version of a channel is named

`nextInChannel(versions, version, options)` of `semver/functions/next-in-channel` returns the text of the next version that no one of `versions` takes in the channel of `version`: the three numbers of `version`, `-`, its channel, `.` and a number. The versions taken are those of `versions` that `parse` reads with the options, with the same three numbers and with the same text as their `channel`. The number of a version is the identifier after its channel, however large it is. The next number is one above the highest number of the versions taken, and at least the number of `version`, or `0` when `version` has none. It returns `null` when `channel` gives `null` for `version`. The package exports it from its root.

#### Scenario: The next number follows the highest one that is taken

- **WHEN** `nextInChannel(["2.0.0-beta.1", "2.0.0-beta.7", "2.0.0-beta.3"], "2.0.0-beta.1")`, `nextInChannel(["2.0.0-beta.9", "2.0.0-beta.10"], "2.0.0-beta.9")` and `nextInChannel(["2.0.0-beta.0"], "2.0.0-beta")` are evaluated in this order
- **THEN** they give `"2.0.0-beta.8"`, `"2.0.0-beta.11"` and `"2.0.0-beta.1"`

#### Scenario: A version that is not taken is the next itself

- **WHEN** `nextInChannel([], "2.0.0-beta.3")`, `nextInChannel(["2.0.0-beta.1"], "2.0.0-beta.3")`, `nextInChannel([], "2.0.0-beta")` and `nextInChannel(["2.0.0-beta"], "2.0.0-beta")` are evaluated in this order
- **THEN** they give `"2.0.0-beta.3"`, `"2.0.0-beta.3"`, `"2.0.0-beta.0"` and `"2.0.0-beta.0"`

#### Scenario: Other channels and other releases take no number

- **WHEN** after `const versions = ["2.0.0-rc.9", "2.0.1-beta.8", "2.1.0-beta.7", "2.0.0", "2.0.0-6", "2.0.0-BETA.5", "2.0.0-beta.next.4", "blerg"];`, `nextInChannel(versions, "2.0.0-beta.1")` and `nextInChannel(versions, "2.0.0-rc.0")` are evaluated in this order
- **THEN** they give `"2.0.0-beta.1"` and `"2.0.0-rc.10"`

#### Scenario: What stands after the number of a version is left out

- **WHEN** `nextInChannel(["2.0.0-alpha.beta.2.hotfix"], "2.0.0-alpha.beta.0")` and `nextInChannel([new SemVer("2.0.0-beta.4.hotfix+build")], new SemVer("2.0.0-beta.4.1"))` are evaluated in this order
- **THEN** they give `"2.0.0-alpha.beta.3"` and `"2.0.0-beta.5"`

#### Scenario: A number larger than a safe integer goes up by one

- **WHEN** `nextInChannel(["2.0.0-nightly.20261220093015123456"], "2.0.0-nightly.1")` and `nextInChannel(["2.0.0-nightly.9007199254740991"], "2.0.0-nightly")` are evaluated in this order
- **THEN** they give `"2.0.0-nightly.20261220093015123457"` and `"2.0.0-nightly.9007199254740992"`

#### Scenario: A version without a channel has no next version

- **WHEN** `nextInChannel(["2.0.0-0"], "2.0.0")`, `nextInChannel(["2.0.0-0"], "2.0.0-0")`, `nextInChannel([], "blerg")` and `nextInChannel(["=2.0.0-beta.1"], "=2.0.0-beta.1", true)` are evaluated in this order
- **THEN** they give `null`, `null`, `null` and `"2.0.0-beta.2"`

#### Scenario: The next version is the newest of its channel

- **WHEN** after `const versions = ["2.0.0-beta.3", "2.0.0-beta.7", "2.0.0-rc.1"]; const next = nextInChannel(versions, "2.0.0-beta.3");`, `next`, `satisfies(next, channelRange("2.0.0-beta.3"))` and `newestInChannel([...versions, next], "2.0.0-beta.3") === next` are evaluated in this order
- **THEN** they give `"2.0.0-beta.8"`, `true` and `true`
