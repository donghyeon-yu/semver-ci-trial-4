# Design

- `src/functions/channel.ts` takes the identifiers of the prerelease before the first one made of digits only. `SemVer` keeps a number that is not a safe integer as a text, so the digits are looked for in the text of each identifier and not by its type.
- `src/ranges/channel-range.ts` writes the range with the syntax of ranges alone: `>=` with the version, and the prerelease wildcard of the channel, such as `2.0.0-beta.*`, joined by ` || ` to the release. So the text can be kept and read later by `Range` without this function. The reading of the wildcard is that of `Range`, by the requirement on a wildcard in a prerelease, and is not built here.
- `src/ranges/newest-in-channel.ts` gives the range to `maxSatisfying`, so that a version admitted by the range that is kept and a version found in a list are never judged differently.
- `src/index.ts` exports the three.
