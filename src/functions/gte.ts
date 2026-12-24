import type { SemVer } from "semver/classes/semver";
import { compare } from "semver/functions/compare";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const gte = (a: SemVer | string, b: SemVer | string, loose?: OptionsOrLoose) => compare(a, b, loose) >= 0;
