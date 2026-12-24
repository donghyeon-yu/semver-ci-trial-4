import { MAX_LENGTH, MAX_SAFE_INTEGER } from "semver/internal/constants";
import { compareIdentifiers } from "semver/internal/identifiers";
import { parseOptions } from "semver/internal/parse-options";
import type { Options, OptionsOrLoose } from "semver/internal/parse-options";
import { safeRe as re, t } from "semver/internal/re";

export type Identifier = string | number;

export type IdentifierBase = string | number | false;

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

export class SemVer {
  declare options: Options;
  declare loose: boolean;
  declare includePrerelease: boolean;
  declare includeBuild: boolean;
  declare raw: string;
  declare major: number;
  declare minor: number;
  declare patch: number;
  declare prerelease: Identifier[];
  declare build: string[];
  declare version: string;

  constructor(version: SemVer | string, options?: OptionsOrLoose) {
    const parsedOptions = parseOptions(options);

    if (version instanceof SemVer) {
      if (
        version.loose === !!parsedOptions.loose &&
        version.includePrerelease === !!parsedOptions.includePrerelease &&
        version.includeBuild === !!parsedOptions.includeBuild
      ) {
        return version;
      } else if (parsedOptions.includeBuild && !version.includeBuild) {
        version = version.version + version.buildSuffix();
      } else {
        version = version.version;
      }
    } else if (typeof version !== "string") {
      throw new TypeError(`Invalid version. Must be a string. Got type "${typeof version}".`);
    }

    if (version.length > MAX_LENGTH) {
      throw new TypeError(`version is longer than ${MAX_LENGTH} characters`);
    }

    this.options = parsedOptions;
    this.loose = !!parsedOptions.loose;
    this.includePrerelease = !!parsedOptions.includePrerelease;
    this.includeBuild = !!parsedOptions.includeBuild;

    const m = version.trim().match(parsedOptions.loose ? re[t.LOOSE] : re[t.FULL]);

    if (!m) {
      throw new TypeError(`Invalid Version: ${version}`);
    }

    this.raw = version;

    this.major = +m[1];
    this.minor = +m[2];
    this.patch = +m[3];

    if (this.major > MAX_SAFE_INTEGER || this.major < 0) {
      throw new TypeError("Invalid major version");
    }

    if (this.minor > MAX_SAFE_INTEGER || this.minor < 0) {
      throw new TypeError("Invalid minor version");
    }

    if (this.patch > MAX_SAFE_INTEGER || this.patch < 0) {
      throw new TypeError("Invalid patch version");
    }

    if (!m[4]) {
      this.prerelease = [];
    } else {
      this.prerelease = m[4].split(".").map((id) => {
        if (/^[0-9]+$/.test(id)) {
          const num = +id;
          if (num >= 0 && num < MAX_SAFE_INTEGER) {
            return num;
          }
        }
        return id;
      });
    }

    this.build = m[5] ? m[5].split(".") : [];
    this.format();
  }

  format() {
    this.version = `${this.major}.${this.minor}.${this.patch}`;
    if (this.prerelease.length) {
      this.version += `-${this.prerelease.join(".")}`;
    }
    if (this.includeBuild) {
      this.version += this.buildSuffix();
    }
    return this.version;
  }

  buildSuffix() {
    return this.build.length ? `+${this.build.join(".")}` : "";
  }

  toString() {
    return this.version;
  }

  compare(other: SemVer | string) {
    if (!(other instanceof SemVer)) {
      if (typeof other === "string" && other === this.version) {
        return 0;
      }
      other = new SemVer(other, this.options);
    }

    if (other.version === this.version && !this.includeBuild) {
      return 0;
    }

    return this.compareMain(other) || this.comparePre(other) || (this.includeBuild ? this.compareBuild(other) : 0);
  }

  compareMain(other: SemVer | string) {
    if (!(other instanceof SemVer)) {
      other = new SemVer(other, this.options);
    }

    if (this.major < other.major) {
      return -1;
    }
    if (this.major > other.major) {
      return 1;
    }
    if (this.minor < other.minor) {
      return -1;
    }
    if (this.minor > other.minor) {
      return 1;
    }
    if (this.patch < other.patch) {
      return -1;
    }
    if (this.patch > other.patch) {
      return 1;
    }
    return 0;
  }

  comparePre(other: SemVer | string) {
    if (!(other instanceof SemVer)) {
      other = new SemVer(other, this.options);
    }

    if (this.prerelease.length && !other.prerelease.length) {
      return -1;
    } else if (!this.prerelease.length && other.prerelease.length) {
      return 1;
    } else if (!this.prerelease.length && !other.prerelease.length) {
      return 0;
    }

    for (let i = 0; ; i++) {
      const a = this.prerelease[i];
      const b = other.prerelease[i];
      if (a === undefined && b === undefined) {
        return 0;
      } else if (b === undefined) {
        return 1;
      } else if (a === undefined) {
        return -1;
      } else if (a === b) {
        continue;
      } else {
        return compareIdentifiers(a, b);
      }
    }
  }

  compareBuild(other: SemVer | string) {
    if (!(other instanceof SemVer)) {
      other = new SemVer(other, this.options);
    }

    for (let i = 0; ; i++) {
      const a = this.build[i];
      const b = other.build[i];
      if (a === undefined && b === undefined) {
        return 0;
      } else if (b === undefined) {
        return 1;
      } else if (a === undefined) {
        return -1;
      } else if (a === b) {
        continue;
      } else {
        return compareIdentifiers(a, b);
      }
    }
  }

  inc(release: string, identifier?: string, identifierBase?: IdentifierBase) {
    if (release.startsWith("pre")) {
      if (!identifier && identifierBase === false) {
        throw new Error("invalid increment argument: identifier is empty");
      }
      if (identifier) {
        const match = `-${identifier}`.match(this.options.loose ? re[t.PRERELEASELOOSE] : re[t.PRERELEASE]);
        if (!match || match[1] !== identifier) {
          throw new Error(`invalid identifier: ${identifier}`);
        }
      }
    }

    switch (release) {
      case "premajor":
        this.prerelease.length = 0;
        this.patch = 0;
        this.minor = 0;
        this.major++;
        this.inc("pre", identifier, identifierBase);
        break;
      case "preminor":
        this.prerelease.length = 0;
        this.patch = 0;
        this.minor++;
        this.inc("pre", identifier, identifierBase);
        break;
      case "prepatch":
        this.prerelease.length = 0;
        this.inc("patch", identifier, identifierBase);
        this.inc("pre", identifier, identifierBase);
        break;
      case "prerelease":
        if (this.prerelease.length === 0) {
          this.inc("patch", identifier, identifierBase);
        }
        this.inc("pre", identifier, identifierBase);
        break;
      case "release":
        if (this.prerelease.length === 0) {
          throw new Error(`version ${this.raw} is not a prerelease`);
        }
        this.prerelease.length = 0;
        break;

      case "major":
        if (this.minor !== 0 || this.patch !== 0 || this.prerelease.length === 0) {
          this.major++;
        }
        this.minor = 0;
        this.patch = 0;
        this.prerelease = [];
        break;
      case "minor":
        if (this.patch !== 0 || this.prerelease.length === 0) {
          this.minor++;
        }
        this.patch = 0;
        this.prerelease = [];
        break;
      case "patch":
        if (this.prerelease.length === 0) {
          this.patch++;
        }
        this.prerelease = [];
        break;
      case "pre": {
        const base = Number(identifierBase) ? 1 : 0;

        if (this.prerelease.length === 0) {
          this.prerelease = [base];
        } else {
          let i = this.prerelease.length;
          while (--i >= 0) {
            const item = this.prerelease[i];
            if (typeof item === "number") {
              this.prerelease[i] = item + 1;
              i = -2;
            }
          }
          if (i === -1) {
            if (identifier === this.prerelease.join(".") && identifierBase === false) {
              throw new Error("invalid increment argument: identifier already exists");
            }
            this.prerelease.push(base);
          }
        }
        if (identifier) {
          let prerelease = [identifier, base];
          if (identifierBase === false) {
            prerelease = [identifier];
          }
          if (isPrereleaseIdentifier(this.prerelease, identifier)) {
            const prereleaseBase = this.prerelease[identifier.split(".").length];
            if (Number.isNaN(Number(prereleaseBase))) {
              this.prerelease = prerelease;
            }
          } else {
            this.prerelease = prerelease;
          }
        }
        break;
      }
      default:
        throw new Error(`invalid increment argument: ${release}`);
    }
    if (this.includeBuild) {
      this.build = [];
    }
    this.raw = this.format() + this.buildSuffix();
    return this;
  }
}
