import type { SemVer } from "semver/classes/semver";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

const DIGITS_ONLY = /^[0-9]+$/;

export const channel = (version: SemVer | string, options?: OptionsOrLoose) => {
  const parsed = parse(version, options);
  if (!parsed) {
    return null;
  }
  const firstNumber = parsed.prerelease.findIndex((identifier) => DIGITS_ONLY.test(String(identifier)));
  const name = firstNumber === -1 ? parsed.prerelease : parsed.prerelease.slice(0, firstNumber);
  return name.length ? name.join(".") : null;
};
