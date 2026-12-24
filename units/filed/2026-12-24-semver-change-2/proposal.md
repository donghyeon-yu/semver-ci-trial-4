# Proposal

## Why

NuGet compares the labels of a prerelease without regard to case, and semver does not. A user of both package sources downloads one version twice, has versions refused that NuGet accepts, and gets an increment that starts again when a label was written in capital letters.

## What Changes

- A new option `ignoreCase` lets versions, comparators, ranges and the functions on them compare letters without their case. The texts stay as they were written.
- A new function `compareIgnoreCase` compares two versions with that option, to be handed to `sort`.
- Without the option nothing changes.
