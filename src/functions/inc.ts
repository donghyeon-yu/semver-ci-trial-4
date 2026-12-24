import { SemVer } from "semver/classes/semver";
import type { IdentifierBase } from "semver/classes/semver";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const inc = (
  version: SemVer | string,
  release: string,
  options?: OptionsOrLoose | string,
  identifier?: string,
  identifierBase?: IdentifierBase
) => {
  if (typeof options === "string") {
    identifierBase = identifier;
    identifier = options;
    options = undefined;
  }

  try {
    return new SemVer(version instanceof SemVer ? version.version : version, options).inc(
      release,
      identifier,
      identifierBase
    ).version;
  } catch {
    return null;
  }
};
