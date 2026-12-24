import type { SemVer } from "semver/classes/semver";
import { compareBuild } from "semver/functions/compare-build";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const rsort = <Version extends SemVer | string>(list: Version[], loose?: OptionsOrLoose) =>
  list.sort((a, b) => compareBuild(b, a, loose));
