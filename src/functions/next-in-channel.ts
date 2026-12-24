import type { SemVer } from "semver/classes/semver";
import { channel } from "semver/functions/channel";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

const numberAfter = (name: string, version: SemVer) => {
  const identifier = version.prerelease[name.split(".").length];
  return identifier === undefined ? undefined : BigInt(identifier);
};

export const nextInChannel = (versions: (SemVer | string)[], version: SemVer | string, options?: OptionsOrLoose) => {
  const parsed = parse(version, options);
  const name = parsed && channel(parsed, options);
  if (!parsed || !name) {
    return null;
  }

  let next = numberAfter(name, parsed) ?? 0n;
  for (const published of versions) {
    const taken = parse(published, options);
    if (!taken || taken.compareMain(parsed) !== 0 || channel(taken, options) !== name) {
      continue;
    }
    const number = numberAfter(name, taken);
    if (number !== undefined && number >= next) {
      next = number + 1n;
    }
  }

  return `${parsed.major}.${parsed.minor}.${parsed.patch}-${name}.${next}`;
};
