# Proposal

## Why

A release tool that adds release types of its own to those of semver needs the arithmetic of an increment. All of it is inside the method `inc` of `SemVer`, which calls itself and writes the text of the version again at each step, so no other code can call a part of it.

## What Changes

- `incrementRelease(version, release)` of `semver/internal/increment-release` raises the numbers of a version for `major`, `minor`, `patch` and `release`.
- `incrementPrerelease(version, identifier, identifierBase)` of `semver/internal/increment-prerelease` raises the prerelease of a version.
- `inc` calls the two. Its results and its errors stay as they are.
