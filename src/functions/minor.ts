import { SemVer } from "semver/classes/semver";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const minor = (a: SemVer | string, loose?: OptionsOrLoose) => new SemVer(a, loose).minor;
