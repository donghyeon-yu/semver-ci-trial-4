import type { Identifier, IdentifierBase, SemVer } from "semver/classes/semver";
import { foldCase } from "semver/internal/fold-case";
import { compareIdentifiers } from "semver/internal/identifiers";
import { readIdentifierBase } from "semver/internal/read-identifier-base";

const isPrereleaseIdentifier = (prerelease: Identifier[], identifier: string, ignoreCase: boolean) => {
  const identifiers = identifier.split(".");
  if (identifiers.length > prerelease.length) {
    return false;
  }

  for (let i = 0; i < identifiers.length; i++) {
    if (compareIdentifiers(foldCase(prerelease[i], ignoreCase), foldCase(identifiers[i], ignoreCase)) !== 0) {
      return false;
    }
  }

  return true;
};

export const incrementPrerelease = (version: SemVer, identifier?: string, identifierBase?: IdentifierBase) => {
  const base = readIdentifierBase(identifierBase);
  const { ignoreCase } = version;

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
      const written = version.prerelease.join(".");
      if (foldCase(identifier, ignoreCase) === foldCase(written, ignoreCase) && identifierBase === false) {
        throw new Error("invalid increment argument: identifier already exists");
      }
      version.prerelease.push(base);
    }
  }

  if (identifier) {
    const named = (name: string) => (identifierBase === false ? [name] : [name, base]);
    if (isPrereleaseIdentifier(version.prerelease, identifier, ignoreCase)) {
      const length = identifier.split(".").length;
      if (Number.isNaN(Number(version.prerelease[length]))) {
        version.prerelease = named(ignoreCase ? version.prerelease.slice(0, length).join(".") : identifier);
      }
    } else {
      version.prerelease = named(identifier);
    }
  }
};
