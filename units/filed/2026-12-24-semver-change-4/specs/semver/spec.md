## MODIFIED Requirements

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

With `premajor`, `preminor` and `prepatch`, `inc` removes the prerelease, raises the version as `major`, `minor` and `patch` raise a version without a prerelease, and then increments as `pre` does. With `prerelease`, it raises the patch number as `patch` does when there is no prerelease, and then increments as `pre` does. With `pre`, where the base is `1` when `Number(identifierBase)` is neither `0` nor `NaN` and `0` otherwise: a version without a prerelease gets the prerelease `[base]`; otherwise the last identifier that is a number goes up by one, and when there is none, the base is added at the end. Then, when the identifier is given and not empty, the prerelease becomes `[identifier, base]`, or `[identifier]` when `identifierBase` is `false`, unless the prerelease starts with the identifiers of `identifier`, split at `.` and each equal by `compareIdentifiers`, and `Number` of the identifier after them is not `NaN`. Before it changes anything, `inc` with a release type that starts with `pre` throws an `Error` with the message `invalid increment argument: identifier is empty` when the identifier is empty and `identifierBase` is `false`, and `invalid identifier: <identifier>` when the identifier is not empty and `-` followed by it is not a prerelease as the version reads one in its mode. With `pre` and `identifierBase` `false`, a version whose prerelease has no number and is written as the identifier throws `invalid increment argument: identifier already exists`. `incrementPrerelease(version, identifier, identifierBase)` of `semver/internal/increment-prerelease` makes the change of `pre` to the prerelease of a `SemVer`, and throws when the identifier already exists as `pre` does; it does not check the identifier otherwise, leaves the numbers, `version`, `raw` and `build` as they are, and returns nothing. `inc` calls it for each release type of this requirement.

#### Scenario: A prerelease is added or raised

- **WHEN** `new SemVer("1.2.3").inc("premajor").version`, `new SemVer("1.2.3").inc("preminor").version`, `new SemVer("1.2.3").inc("prepatch").version`, `new SemVer("1.2.3").inc("prerelease").version`, `new SemVer("1.2.4-0").inc("prerelease").version`, `new SemVer("1.2.3-alpha").inc("prerelease").version` and `new SemVer("1.2.3-alpha.1.beta").inc("prerelease").version` are evaluated in this order
- **THEN** they give `"2.0.0-0"`, `"1.3.0-0"`, `"1.2.4-0"`, `"1.2.4-0"`, `"1.2.4-1"`, `"1.2.3-alpha.0"` and `"1.2.3-alpha.2.beta"`

#### Scenario: A prerelease is named by an identifier

- **WHEN** `new SemVer("1.2.3").inc("prerelease", "beta").version`, `new SemVer("1.2.4-beta.0").inc("prerelease", "beta").version`, `new SemVer("1.2.4-alpha.3").inc("prerelease", "beta").version`, `new SemVer("1.2.3").inc("premajor", "rc", "1").version` and `new SemVer("1.2.3").inc("prerelease", "dev", false).version` are evaluated in this order
- **THEN** they give `"1.2.4-beta.0"`, `"1.2.4-beta.1"`, `"1.2.4-beta.0"`, `"2.0.0-rc.1"` and `"1.2.4-dev"`

#### Scenario: A wrong identifier throws and changes nothing

- **WHEN** after `const v = new SemVer("1.0.0");`, `v.inc("prerelease", "hot/mess")`, `v.version`, `new SemVer("1.2.3").inc("prerelease", "", false)` and `new SemVer("1.2.3-dev").inc("prerelease", "dev", false)` are evaluated in this order
- **THEN** they give a thrown `Error` with the message `"invalid identifier: hot/mess"`, `"1.0.0"`, a thrown `Error` with the message `"invalid increment argument: identifier is empty"` and a thrown `Error` with the message `"invalid increment argument: identifier already exists"`

#### Scenario: A function of its own raises the prerelease of a version

- **WHEN** after `const v = new SemVer("1.2.3-beta.4");`, `incrementPrerelease(v)`, `v.prerelease`, `[v.version, v.raw]` and `v.format()` are evaluated in this order
- **THEN** they give `undefined`, `["beta", 5]`, `["1.2.3-beta.4", "1.2.3-beta.4"]` and `"1.2.3-beta.5"`

#### Scenario: A function of its own names a prerelease

- **WHEN** after `const v = new SemVer("1.2.3-beta.4"); const w = new SemVer("1.2.3"); incrementPrerelease(v, "rc", "1"); incrementPrerelease(w, "rc", false);`, `v.format()` and `w.format()` are evaluated in this order
- **THEN** they give `"1.2.3-rc.1"` and `"1.2.3-rc"`

#### Scenario: The function for prereleases leaves the check of an identifier to an increment

- **WHEN** after `const v = new SemVer("1.2.3"); incrementPrerelease(v, "hot/mess");`, `v.prerelease` and `incrementPrerelease(new SemVer("1.2.3-dev"), "dev", false)` are evaluated in this order
- **THEN** they give `["hot/mess", 0]` and a thrown `Error` with the message `"invalid increment argument: identifier already exists"`
