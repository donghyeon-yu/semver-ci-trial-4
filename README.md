# semver

Reads versions of Semantic Versioning 2.0.0, compares and increments them, and tests them against ranges. What it does is `specs/semver/spec.md`.

- `semver` exports from its root the functions, classes and constants that the Purpose of the spec names, and `semver/classes` exports `SemVer`, `Range` and `Comparator`. `src/index.ts` and `src/classes/index.ts` re-export them by name from the files below; they load only when each of those files exports its names.
- The layout is one export a file, named as the export: `src/classes/` holds `SemVer`, `Comparator` and `Range`; `src/functions/` the functions on versions, such as `compare` in `src/functions/compare.ts`; `src/ranges/` the functions on ranges, such as `subset` in `src/ranges/subset.ts`; `src/internal/` the constants, the regular expressions, the cache, the comparison of identifiers, the folding of their case, the two steps of an increment, the reading of the base of an increment, the reading of options and the removal of whitespace after an operator. `split.json` of the trial names the files of each requirement.
- A file of `src/` imports another by the package name and the path of the file without its extension, such as `import { SemVer } from "semver/classes/semver"`, and a type with `import type`. A test imports the same way, from the file that holds what it shows, such as `import { compare } from "semver/functions/compare"`. Neither imports `semver` or `semver/classes`.
- The code is TypeScript that Node 26 runs as it is: no build step, no dependency, and only syntax that Node strips (no `enum`, no `namespace`, no parameter properties).
- Each requirement of the spec has one test file, `test/<name>.test.ts` with the name that the split gives it. Each scenario has one test in it, a top-level `test("<the name of the scenario>", …)` of `node:test`.
- `npm test` runs every test. Each test file stands for a slow one: `scripts/slow.ts` holds it for ten seconds, and four files run at a time, so the whole takes a little over two minutes.
- `package.json`, `checks.toml`, `README.md`, `scripts/`, `src/index.ts` and `src/classes/index.ts` are not changed.
