import type { SemVer } from "semver/classes/semver";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const prerelease = (version: SemVer | string, options?: OptionsOrLoose) => {
  const parsed = parse(version, options);
  return parsed && parsed.prerelease.length ? parsed.prerelease : null;
};
