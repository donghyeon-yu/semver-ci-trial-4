import { SemVer } from "semver/classes/semver";
import { parse } from "semver/functions/parse";
import { RELEASE_TYPES } from "semver/internal/constants";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const truncate = (version: SemVer | string, truncation: string, options?: OptionsOrLoose) => {
  if (!RELEASE_TYPES.includes(truncation)) {
    return null;
  }

  const clonedVersion = cloneInputVersion(version, options);
  return clonedVersion && doTruncation(clonedVersion, truncation);
};

const cloneInputVersion = (version: SemVer | string, options?: OptionsOrLoose) => {
  const versionStringToParse = version instanceof SemVer ? version.version : version;

  return parse(versionStringToParse, options);
};

const doTruncation = (version: SemVer, truncation: string) => {
  if (isPrerelease(truncation)) {
    return version.version;
  }

  version.prerelease = [];
  version.build = [];

  switch (truncation) {
    case "major":
      version.minor = 0;
      version.patch = 0;
      break;
    case "minor":
      version.patch = 0;
      break;
  }

  return version.format();
};

const isPrerelease = (type: string) => {
  return type.startsWith("pre");
};
