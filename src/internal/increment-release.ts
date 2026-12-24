import type { SemVer } from "semver/classes/semver";

export const incrementRelease = (version: SemVer, release: string) => {
  switch (release) {
    case "major":
      if (version.minor !== 0 || version.patch !== 0 || version.prerelease.length === 0) {
        version.major++;
      }
      version.minor = 0;
      version.patch = 0;
      version.prerelease = [];
      break;
    case "minor":
      if (version.patch !== 0 || version.prerelease.length === 0) {
        version.minor++;
      }
      version.patch = 0;
      version.prerelease = [];
      break;
    case "patch":
      if (version.prerelease.length === 0) {
        version.patch++;
      }
      version.prerelease = [];
      break;
    case "release":
      if (version.prerelease.length === 0) {
        throw new Error(`version ${version.raw} is not a prerelease`);
      }
      version.prerelease.length = 0;
      break;
    default:
      throw new Error(`invalid increment argument: ${release}`);
  }
};
