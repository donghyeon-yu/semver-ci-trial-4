## ADDED Requirements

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

## MODIFIED Requirements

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

### Requirement: The regular expressions of versions and ranges are named

`semver/internal/re` exports `t`, an object that maps each of the names NUMERICIDENTIFIER, NUMERICIDENTIFIERLOOSE, NONNUMERICIDENTIFIER, MAINVERSION, MAINVERSIONLOOSE, PRERELEASEIDENTIFIER, PRERELEASEIDENTIFIERLOOSE, PRERELEASE, PRERELEASELOOSE, BUILDIDENTIFIER, BUILD, FULLPLAIN, FULL, LOOSEPLAIN, LOOSE, GTLT, XRANGEIDENTIFIERLOOSE, XRANGEIDENTIFIER, XRANGEPLAIN, XRANGEPLAINLOOSE, XRANGE, XRANGELOOSE, COERCEPLAIN, COERCE, COERCEFULL, COERCERTL, COERCERTLFULL, LONETILDE, TILDETRIM, TILDE, TILDELOOSE, LONECARET, CARETTRIM, CARET, CARETLOOSE, COMPARATORLOOSE, COMPARATOR, COMPARATORTRIM, HYPHENRANGE, HYPHENRANGELOOSE, STAR, GTE0, GTE0PRE, EXCLUSION and EXCLUSIONLOOSE, in this order, to the numbers from `0` to `44`; `re`, an array that holds a regular expression at each of those numbers; and `src`, an array that holds at each number the source text of the regular expression of `re` there. The expressions of COERCERTL, COERCERTLFULL, TILDETRIM, CARETTRIM, COMPARATORTRIM, EXCLUSION and EXCLUSIONLOOSE have the flag `g`, and the others no flag. `re[t.FULL]` matches a whole text in the form of a version that `SemVer` reads in strict mode, and `re[t.LOOSE]` one in loose mode, the limits of length and size aside; groups 1 to 5 of either capture the major, minor and patch numbers, the prerelease and the build metadata. `re[t.EXCLUSION]` matches each `!=` with the partial version after it in a part of a range in strict mode, and `re[t.EXCLUSIONLOOSE]` in loose mode, each with the whitespace character before it; groups 1 to 5 of either capture the parts of the partial version, its prerelease and its build metadata.

#### Scenario: Tokens number the regular expressions

- **WHEN** `t` and `[re.length, src.length]` are evaluated in this order
- **THEN** they give `{ NUMERICIDENTIFIER: 0, NUMERICIDENTIFIERLOOSE: 1, NONNUMERICIDENTIFIER: 2, MAINVERSION: 3, MAINVERSIONLOOSE: 4, PRERELEASEIDENTIFIER: 5, PRERELEASEIDENTIFIERLOOSE: 6, PRERELEASE: 7, PRERELEASELOOSE: 8, BUILDIDENTIFIER: 9, BUILD: 10, FULLPLAIN: 11, FULL: 12, LOOSEPLAIN: 13, LOOSE: 14, GTLT: 15, XRANGEIDENTIFIERLOOSE: 16, XRANGEIDENTIFIER: 17, XRANGEPLAIN: 18, XRANGEPLAINLOOSE: 19, XRANGE: 20, XRANGELOOSE: 21, COERCEPLAIN: 22, COERCE: 23, COERCEFULL: 24, COERCERTL: 25, COERCERTLFULL: 26, LONETILDE: 27, TILDETRIM: 28, TILDE: 29, TILDELOOSE: 30, LONECARET: 31, CARETTRIM: 32, CARET: 33, CARETLOOSE: 34, COMPARATORLOOSE: 35, COMPARATOR: 36, COMPARATORTRIM: 37, HYPHENRANGE: 38, HYPHENRANGELOOSE: 39, STAR: 40, GTE0: 41, GTE0PRE: 42, EXCLUSION: 43, EXCLUSIONLOOSE: 44 }` and `[45, 45]`

#### Scenario: A version is matched and its parts captured

- **WHEN** `re[t.FULL].exec("v1.2.3-beta.1+build.5").slice(1)`, `re[t.FULL].test("=1.2.3")`, `re[t.LOOSE].test("=1.2.3")`, `src[t.FULL] === re[t.FULL].source` and `[re[t.COMPARATORTRIM].flags, re[t.FULL].flags]` are evaluated in this order
- **THEN** they give `["1", "2", "3", "beta.1", "build.5"]`, `false`, `true`, `true` and `["g", ""]`

#### Scenario: The exclusions of a part of a range are matched

- **WHEN** `"^1.0.0 !=1.2.3 != 1.4.x".match(re[t.EXCLUSION])`, `[..."!=1.2.3-rc+b".matchAll(re[t.EXCLUSION])][0].slice(1)`, `"!=01.2.3".match(re[t.EXCLUSION])` and `"!=01.2.3".match(re[t.EXCLUSIONLOOSE])` are evaluated in this order
- **THEN** they give `[" !=1.2.3", " != 1.4.x"]`, `["1", "2", "3", "rc", "b"]`, `null` and `["!=01.2.3"]`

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
