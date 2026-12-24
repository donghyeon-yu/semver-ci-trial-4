## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: The regular expressions of versions and ranges are named

`semver/internal/re` exports `t`, an object that maps each of the names NUMERICIDENTIFIER, NUMERICIDENTIFIERLOOSE, NONNUMERICIDENTIFIER, MAINVERSION, MAINVERSIONLOOSE, PRERELEASEIDENTIFIER, PRERELEASEIDENTIFIERLOOSE, PRERELEASE, PRERELEASELOOSE, BUILDIDENTIFIER, BUILD, FULLPLAIN, FULL, LOOSEPLAIN, LOOSE, GTLT, XRANGEIDENTIFIERLOOSE, XRANGEIDENTIFIER, XRANGEPLAIN, XRANGEPLAINLOOSE, XRANGE, XRANGELOOSE, COERCEPLAIN, COERCE, COERCEFULL, COERCERTL, COERCERTLFULL, LONETILDE, TILDETRIM, TILDE, TILDELOOSE, LONECARET, CARETTRIM, CARET, CARETLOOSE, COMPARATORLOOSE, COMPARATOR, COMPARATORTRIM, HYPHENRANGE, HYPHENRANGELOOSE, STAR, GTE0, GTE0PRE, EXCLUSION, EXCLUSIONLOOSE and COMMA, in this order, to the numbers from `0` to `45`; `re`, an array that holds a regular expression at each of those numbers; and `src`, an array that holds at each number the source text of the regular expression of `re` there. The expressions of COERCERTL, COERCERTLFULL, TILDETRIM, CARETTRIM, COMPARATORTRIM, EXCLUSION, EXCLUSIONLOOSE and COMMA have the flag `g`, and the others no flag. `re[t.FULL]` matches a whole text in the form of a version that `SemVer` reads in strict mode, and `re[t.LOOSE]` one in loose mode, the limits of length and size aside; groups 1 to 5 of either capture the major, minor and patch numbers, the prerelease and the build metadata. `re[t.EXCLUSION]` matches each `!=` with the partial version after it in a part of a range in strict mode, and `re[t.EXCLUSIONLOOSE]` in loose mode, each with the whitespace character before it; groups 1 to 5 of either capture the parts of the partial version, its prerelease and its build metadata. `re[t.COMMA]` matches a comma between two characters that are neither whitespace nor a comma, with the whitespace around it and the character before it, which group 1 captures.

#### Scenario: Tokens number the regular expressions

- **WHEN** `t` and `[re.length, src.length]` are evaluated in this order
- **THEN** they give `{ NUMERICIDENTIFIER: 0, NUMERICIDENTIFIERLOOSE: 1, NONNUMERICIDENTIFIER: 2, MAINVERSION: 3, MAINVERSIONLOOSE: 4, PRERELEASEIDENTIFIER: 5, PRERELEASEIDENTIFIERLOOSE: 6, PRERELEASE: 7, PRERELEASELOOSE: 8, BUILDIDENTIFIER: 9, BUILD: 10, FULLPLAIN: 11, FULL: 12, LOOSEPLAIN: 13, LOOSE: 14, GTLT: 15, XRANGEIDENTIFIERLOOSE: 16, XRANGEIDENTIFIER: 17, XRANGEPLAIN: 18, XRANGEPLAINLOOSE: 19, XRANGE: 20, XRANGELOOSE: 21, COERCEPLAIN: 22, COERCE: 23, COERCEFULL: 24, COERCERTL: 25, COERCERTLFULL: 26, LONETILDE: 27, TILDETRIM: 28, TILDE: 29, TILDELOOSE: 30, LONECARET: 31, CARETTRIM: 32, CARET: 33, CARETLOOSE: 34, COMPARATORLOOSE: 35, COMPARATOR: 36, COMPARATORTRIM: 37, HYPHENRANGE: 38, HYPHENRANGELOOSE: 39, STAR: 40, GTE0: 41, GTE0PRE: 42, EXCLUSION: 43, EXCLUSIONLOOSE: 44, COMMA: 45 }` and `[46, 46]`

#### Scenario: A version is matched and its parts captured

- **WHEN** `re[t.FULL].exec("v1.2.3-beta.1+build.5").slice(1)`, `re[t.FULL].test("=1.2.3")`, `re[t.LOOSE].test("=1.2.3")`, `src[t.FULL] === re[t.FULL].source` and `[re[t.COMPARATORTRIM].flags, re[t.FULL].flags]` are evaluated in this order
- **THEN** they give `["1", "2", "3", "beta.1", "build.5"]`, `false`, `true`, `true` and `["g", ""]`

#### Scenario: The exclusions of a part of a range are matched

- **WHEN** `"^1.0.0 !=1.2.3 != 1.4.x".match(re[t.EXCLUSION])`, `[..."!=1.2.3-rc+b".matchAll(re[t.EXCLUSION])][0].slice(1)`, `"!=01.2.3".match(re[t.EXCLUSION])` and `"!=01.2.3".match(re[t.EXCLUSIONLOOSE])` are evaluated in this order
- **THEN** they give `[" !=1.2.3", " != 1.4.x"]`, `["1", "2", "3", "rc", "b"]`, `null` and `["!=01.2.3"]`

#### Scenario: The commas between comparators are matched

- **WHEN** `">= 1.2.0, < 1.2.5,<2".match(re[t.COMMA])`, `">=1.2.0 , <2".replace(re[t.COMMA], "$1 ")` and `", 1.2.0,,1.3.0 ,".match(re[t.COMMA])` are evaluated in this order
- **THEN** they give `["0, ", "5,"]`, `">=1.2.0 <2"` and `null`
