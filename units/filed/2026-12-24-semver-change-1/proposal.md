# Proposal

## Why

Firmware is built again under the same version with a new toolchain, as `1.4.0+7` and then `1.4.0+8`. Build metadata does not count for precedence, so an update server cannot tell the two builds apart, and `valid`, `inc` and ranges drop the build.

## What Changes

- An option `includeBuild`, beside `includePrerelease`, with which build metadata counts wherever a version, a comparator or a range is read with it.
- A version that is incremented or truncated to `major`, `minor` or `patch` under the option has no build metadata.
- Without the option nothing changes.
