## ADDED Requirements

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
