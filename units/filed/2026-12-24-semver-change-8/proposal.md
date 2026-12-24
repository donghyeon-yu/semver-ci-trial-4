# Proposal

## Why

Several pipelines publish prereleases of the same version, and `inc` knows only the version that it is given, so two of them can take the same number. A base other than `1` is read as `0`, so numbers cannot go on from where another registry ended, and a base that is not a number is taken without a word.

## What Changes

- `nextInChannel(versions, version, options)` gives the next version of a channel that no published version takes.
- `inc` takes any whole number less than `MAX_SAFE_INTEGER` as the base. A number of the prerelease that is lower goes up to the base.
- `inc` with a release type that starts with `pre` throws `invalid identifier base: <identifierBase>` for another base, and the function `inc` gives `null`.
