import type { SemVer } from "semver/classes/semver";
import { compare } from "semver/functions/compare";

export const compareLoose = (a: SemVer | string, b: SemVer | string) => compare(a, b, true);
