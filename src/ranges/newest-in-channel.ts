import type { SemVer } from "semver/classes/semver";
import type { OptionsOrLoose } from "semver/internal/parse-options";
import { channelRange } from "semver/ranges/channel-range";
import { maxSatisfying } from "semver/ranges/max-satisfying";

export const newestInChannel = <Version extends SemVer | string>(
  versions: Version[],
  version: SemVer | string,
  options?: OptionsOrLoose
) => {
  const range = channelRange(version, options);
  return range === null ? null : maxSatisfying(versions, range, options);
};
