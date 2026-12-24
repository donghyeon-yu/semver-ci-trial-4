# Proposal

## Why

Customers get updates from the channel of the version that they installed: whoever has `2.0.0-beta.3` gets the later betas of `2.0.0` and then `2.0.0`, but no `rc` and no `alpha`. The library reads a prerelease only as a list of identifiers, so each user cuts the channel out of it with an expression of their own, which breaks on `beta.3.hotfix` and on a timestamp.

## What Changes

- `channel` names the channel of a version.
- `channelRange` writes, as a text that can be kept, the range that whoever has a version installed follows.
- `newestInChannel` finds in a list the newest version that whoever has a version installed should get.
- The package exports the three from its root.
