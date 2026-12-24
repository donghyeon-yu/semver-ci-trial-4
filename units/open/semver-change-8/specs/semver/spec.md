## ADDED Requirements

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

## MODIFIED Requirements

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
