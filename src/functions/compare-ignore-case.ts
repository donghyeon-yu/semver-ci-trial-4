import type { SemVer } from "semver/classes/semver";
import { compare } from "semver/functions/compare";

export const compareIgnoreCase = (a: SemVer | string, b: SemVer | string) => compare(a, b, { ignoreCase: true });
