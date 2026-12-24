import type { Range } from "semver/classes/range";
import type { SemVer } from "semver/classes/semver";
import type { OptionsOrLoose } from "semver/internal/parse-options";
import { outside } from "semver/ranges/outside";

export const gtr = (version: SemVer | string, range: Range | string, options?: OptionsOrLoose) =>
  outside(version, range, ">", options);
