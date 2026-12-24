# Proposal

## Why

Prereleases are published in channels, and a machine that follows one channel needs a range for it. `>=2.0.0-beta.0 <2.0.0-rc.0` lets `2.0.0-nightly.5` in, and `2.0.0-beta.*` throws.

## What Changes

- A comparator of a range reads a `*` at the end of a prerelease, alone as in `2.0.0-*` or after identifiers as in `2.0.0-beta.*`, with or without an operator, a tilde or a caret.
- `semver/internal/re` names two more regular expressions, `PRERELEASEWILDCARD` and `PRERELEASEWILDCARDLOOSE`.
