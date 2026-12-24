# Design

- Each function changes the `SemVer` that it is given and returns nothing. It does not write `version` and `raw`: `inc` writes them once, after the last step.
- `inc` keeps the check of the identifier, because it comes before any change and reads the mode of the version. `incrementPrerelease` keeps the error for an identifier that already exists, because it depends on the prerelease that it raises.
- `premajor`, `preminor` and `prepatch` empty the prerelease first, so that `incrementRelease` always raises the number, and then call `incrementRelease` with the name after `pre`. The numbers have one place where they are raised.
- `incrementRelease` throws for each release type that it does not know. `inc` hands it every release type that is not one of a prerelease, so the error of an unknown one is thrown there.
- The two files import `SemVer` as a type only, so no import between them and the class goes in a circle when the code runs.
- The array of the prerelease is emptied or replaced in the same cases as before, for a caller that holds it.
