import type { Identifier, IdentifierBase, SemVer } from "semver/classes/semver";
import { compareIdentifiers } from "semver/internal/identifiers";
import { readIdentifierBase } from "semver/internal/read-identifier-base";

const isPrereleaseIdentifier = (prerelease: Identifier[], identifier: string) => {
  const identifiers = identifier.split(".");
  if (identifiers.length > prerelease.length) {
    return false;
  }

  for (let i = 0; i < identifiers.length; i++) {
    if (compareIdentifiers(prerelease[i], identifiers[i]) !== 0) {
      return false;
    }
  }

  return true;
};

export const incrementPrerelease = (version: SemVer, identifier?: string, identifierBase?: IdentifierBase) => {
  const base = readIdentifierBase(identifierBase);

  if (version.prerelease.length === 0) {
    version.prerelease = [base];
  } else {
    let i = version.prerelease.length;
    while (--i >= 0) {
      const item = version.prerelease[i];
      if (typeof item === "number") {
        version.prerelease[i] = Math.max(item + 1, base);
        i = -2;
      }
    }
    if (i === -1) {
      if (identifier === version.prerelease.join(".") && identifierBase === false) {
        throw new Error("invalid increment argument: identifier already exists");
      }
      version.prerelease.push(base);
    }
  }

  if (identifier) {
    const prerelease = identifierBase === false ? [identifier] : [identifier, base];
    if (isPrereleaseIdentifier(version.prerelease, identifier)) {
      const prereleaseBase = version.prerelease[identifier.split(".").length];
      if (Number.isNaN(Number(prereleaseBase))) {
        version.prerelease = prerelease;
      }
    } else {
      version.prerelease = prerelease;
    }
  }
};
