# Design

- `readIdentifierBase` in `src/internal/read-identifier-base.ts` reads the base and throws when it is not a whole number. `SemVer.inc` calls it with the checks of the identifier, before a number of the version changes, and `incrementPrerelease` calls it for the value.
- In `incrementPrerelease`, the last number of the prerelease becomes the higher of itself plus one and the base, so a base that is given at each call does not hold the number back.
- `src/functions/next-in-channel.ts` finds the channel with `channel`, so that both read a channel in the same way. It reads the numbers as `BigInt`, because a number that is not a safe integer stays a text in `prerelease` and loses digits as a `Number`.
- `nextInChannel` reads a list and reserves nothing: two pipelines that read the same list at the same time get the same version.
