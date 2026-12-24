import { SemVer } from "semver/classes/semver";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const patch = (a: SemVer | string, loose?: OptionsOrLoose) => new SemVer(a, loose).patch;
