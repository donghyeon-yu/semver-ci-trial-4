# Proposal

## Why

The advisories of GitHub and the manifests of Cargo join the comparators of a range with commas, which `semver` does not read, so each caller replaces them before each call. For a policy file, the range of a dependency is also needed without its affected published versions, with the rest of its text as its author wrote it.

## What Changes

- A comma between two comparators of a range is read as a space. `raw` keeps it.
- `excludeAffected(versions, range, affected, options)` returns the text of a range with `!=` and the version for each affected published version that it admits, and the package exports it from its root.
- `semver/internal/re` names the regular expression of the comma `COMMA`.
