import { SemVer } from "semver/classes/semver";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const parse = (version: SemVer | string, options?: OptionsOrLoose, throwErrors = false) => {
  if (version instanceof SemVer) {
    return version;
  }
  try {
    return new SemVer(version, options);
  } catch (er) {
    if (!throwErrors) {
      return null;
    }
    throw er;
  }
};
