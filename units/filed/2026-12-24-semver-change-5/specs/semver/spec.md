## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: The regular expressions of versions and ranges are named

`semver/internal/re` exports `t`, an object that maps each of the names NUMERICIDENTIFIER, NUMERICIDENTIFIERLOOSE, NONNUMERICIDENTIFIER, MAINVERSION, MAINVERSIONLOOSE, PRERELEASEIDENTIFIER, PRERELEASEIDENTIFIERLOOSE, PRERELEASE, PRERELEASELOOSE, BUILDIDENTIFIER, BUILD, FULLPLAIN, FULL, LOOSEPLAIN, LOOSE, GTLT, XRANGEIDENTIFIERLOOSE, XRANGEIDENTIFIER, XRANGEPLAIN, XRANGEPLAINLOOSE, XRANGE, XRANGELOOSE, COERCEPLAIN, COERCE, COERCEFULL, COERCERTL, COERCERTLFULL, LONETILDE, TILDETRIM, TILDE, TILDELOOSE, LONECARET, CARETTRIM, CARET, CARETLOOSE, COMPARATORLOOSE, COMPARATOR, COMPARATORTRIM, HYPHENRANGE, HYPHENRANGELOOSE, STAR, GTE0, GTE0PRE, PRERELEASEWILDCARD and PRERELEASEWILDCARDLOOSE, in this order, to the numbers from `0` to `44`; `re`, an array that holds a regular expression at each of those numbers; and `src`, an array that holds at each number the source text of the regular expression of `re` there. The expressions of COERCERTL, COERCERTLFULL, TILDETRIM, CARETTRIM and COMPARATORTRIM have the flag `g`, and the others no flag. `re[t.FULL]` matches a whole text in the form of a version that `SemVer` reads in strict mode, and `re[t.LOOSE]` one in loose mode, the limits of length and size aside; groups 1 to 5 of either capture the major, minor and patch numbers, the prerelease and the build metadata. `re[t.PRERELEASEWILDCARD]` matches a whole comparator whose prerelease ends with a wildcard in strict mode, and `re[t.PRERELEASEWILDCARDLOOSE]` one in loose mode; group 1 of either captures the operator, group 2 the three numbers joined by `.`, and group 6 the identifiers before the `*`, each with the `.` after it.

#### Scenario: Tokens number the regular expressions

- **WHEN** `t` and `[re.length, src.length]` are evaluated in this order
- **THEN** they give `{ NUMERICIDENTIFIER: 0, NUMERICIDENTIFIERLOOSE: 1, NONNUMERICIDENTIFIER: 2, MAINVERSION: 3, MAINVERSIONLOOSE: 4, PRERELEASEIDENTIFIER: 5, PRERELEASEIDENTIFIERLOOSE: 6, PRERELEASE: 7, PRERELEASELOOSE: 8, BUILDIDENTIFIER: 9, BUILD: 10, FULLPLAIN: 11, FULL: 12, LOOSEPLAIN: 13, LOOSE: 14, GTLT: 15, XRANGEIDENTIFIERLOOSE: 16, XRANGEIDENTIFIER: 17, XRANGEPLAIN: 18, XRANGEPLAINLOOSE: 19, XRANGE: 20, XRANGELOOSE: 21, COERCEPLAIN: 22, COERCE: 23, COERCEFULL: 24, COERCERTL: 25, COERCERTLFULL: 26, LONETILDE: 27, TILDETRIM: 28, TILDE: 29, TILDELOOSE: 30, LONECARET: 31, CARETTRIM: 32, CARET: 33, CARETLOOSE: 34, COMPARATORLOOSE: 35, COMPARATOR: 36, COMPARATORTRIM: 37, HYPHENRANGE: 38, HYPHENRANGELOOSE: 39, STAR: 40, GTE0: 41, GTE0PRE: 42, PRERELEASEWILDCARD: 43, PRERELEASEWILDCARDLOOSE: 44 }` and `[45, 45]`

#### Scenario: A version is matched and its parts captured

- **WHEN** `re[t.FULL].exec("v1.2.3-beta.1+build.5").slice(1)`, `re[t.FULL].test("=1.2.3")`, `re[t.LOOSE].test("=1.2.3")`, `src[t.FULL] === re[t.FULL].source` and `[re[t.COMPARATORTRIM].flags, re[t.FULL].flags]` are evaluated in this order
- **THEN** they give `["1", "2", "3", "beta.1", "build.5"]`, `false`, `true`, `true` and `["g", ""]`

#### Scenario: A comparator with a prerelease wildcard is matched and its parts captured

- **WHEN** after `const m = re[t.PRERELEASEWILDCARD].exec(">=v1.2.3-beta.1.*");`, `[m[1], m[2], m[6]]`, `re[t.PRERELEASEWILDCARD].exec("1.2.3-*")[6]`, `re[t.PRERELEASEWILDCARD].test("01.2.3-*")` and `re[t.PRERELEASEWILDCARDLOOSE].test("01.2.3-*")` are evaluated in this order
- **THEN** they give `[">=", "1.2.3", "beta.1."]`, `""`, `false` and `true`
