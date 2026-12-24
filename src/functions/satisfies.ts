import { Range } from "semver/classes/range";
import type { SemVer } from "semver/classes/semver";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const satisfies = (version: SemVer | string, range: Range | string, options?: OptionsOrLoose) => {
  try {
    range = new Range(range, options);
  } catch {
    return false;
  }
  return range.test(version);
};
