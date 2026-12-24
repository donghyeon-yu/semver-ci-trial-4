import { SemVer } from "semver/classes/semver";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const compare = (a: SemVer | string, b: SemVer | string, loose?: OptionsOrLoose) =>
  new SemVer(a, loose).compare(new SemVer(b, loose));
