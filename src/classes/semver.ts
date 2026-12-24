import { MAX_LENGTH, MAX_SAFE_INTEGER } from "semver/internal/constants";
import { foldCase } from "semver/internal/fold-case";
import { compareIdentifiers } from "semver/internal/identifiers";
import { parseOptions } from "semver/internal/parse-options";
import type { Options, OptionsOrLoose } from "semver/internal/parse-options";
import { safeRe as re, t } from "semver/internal/re";

export type Identifier = string | number;

export type IdentifierBase = string | number | false;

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

export class SemVer {
  declare options: Options;
  declare loose: boolean;
  declare includePrerelease: boolean;
  declare ignoreCase: boolean;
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
        version.ignoreCase === !!parsedOptions.ignoreCase
      ) {
        return version;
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
    this.ignoreCase = !!parsedOptions.ignoreCase;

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
    return this.version;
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

    if (other.version === this.version) {
      return 0;
    }

    return this.compareMain(other) || this.comparePre(other);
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
      const a = foldCase(this.prerelease[i], this.ignoreCase);
      const b = foldCase(other.prerelease[i], this.ignoreCase);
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
      const a = foldCase(this.build[i], this.ignoreCase);
      const b = foldCase(other.build[i], this.ignoreCase);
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
            const written = this.prerelease.join(".");
            if (
              identifierBase === false &&
              foldCase(identifier, this.ignoreCase) === foldCase(written, this.ignoreCase)
            ) {
              throw new Error("invalid increment argument: identifier already exists");
            }
            this.prerelease.push(base);
          }
        }
        if (identifier) {
          const named = (name: string) => (identifierBase === false ? [name] : [name, base]);
          if (isPrereleaseIdentifier(this.prerelease, identifier, this.ignoreCase)) {
            const length = identifier.split(".").length;
            if (Number.isNaN(Number(this.prerelease[length]))) {
              this.prerelease = named(this.ignoreCase ? this.prerelease.slice(0, length).join(".") : identifier);
            }
          } else {
            this.prerelease = named(identifier);
          }
        }
        break;
      }
      default:
        throw new Error(`invalid increment argument: ${release}`);
    }
    this.raw = this.format();
    if (this.build.length) {
      this.raw += `+${this.build.join(".")}`;
    }
    return this;
  }
}
