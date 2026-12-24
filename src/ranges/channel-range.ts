import type { SemVer } from "semver/classes/semver";
import { channel } from "semver/functions/channel";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const channelRange = (version: SemVer | string, options?: OptionsOrLoose) => {
  const parsed = parse(version, options);
  if (!parsed) {
    return null;
  }
  const release = `${parsed.major}.${parsed.minor}.${parsed.patch}`;
  if (!parsed.prerelease.length) {
    return `^${release}`;
  }
  const name = channel(parsed, options);
  const prereleases = name === null ? "*" : `${name}.*`;
  return `>=${parsed.version} ${release}-${prereleases} || ${release}`;
};
