import type { SemVer } from "semver/classes/semver";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const valid = (version: SemVer | string, options?: OptionsOrLoose) => {
  const v = parse(version, options);
  return v ? v.version : null;
};
