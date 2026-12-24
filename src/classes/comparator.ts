import { Range } from "semver/classes/range";
import { SemVer } from "semver/classes/semver";
import { cmp } from "semver/functions/cmp";
import { foldCase } from "semver/internal/fold-case";
import { parseOptions } from "semver/internal/parse-options";
import type { Options, OptionsOrLoose } from "semver/internal/parse-options";
import { safeRe as re, t } from "semver/internal/re";

const ANY = Symbol("SemVer ANY");

export class Comparator {
  declare options: Options;
  declare loose: boolean;
  declare operator: string;
  declare semver: SemVer | typeof ANY;
  declare value: string;

  static get ANY() {
    return ANY;
  }

  constructor(comp: Comparator | string, options?: OptionsOrLoose) {
    const parsedOptions = parseOptions(options);

    if (comp instanceof Comparator) {
      if (comp.loose === !!parsedOptions.loose) {
        return comp;
      } else {
        comp = comp.value;
      }
    }

    comp = comp.trim().split(/\s+/).join(" ");
    this.options = parsedOptions;
    this.loose = !!parsedOptions.loose;
    this.parse(comp);

    if (this.semver === ANY) {
      this.value = "";
    } else {
      this.value = this.operator + this.semver.version;
    }
  }

  parse(comp: string) {
    const r = this.options.loose ? re[t.COMPARATORLOOSE] : re[t.COMPARATOR];
    const m = comp.match(r);

    if (!m) {
      throw new TypeError(`Invalid comparator: ${comp}`);
    }

    this.operator = m[1] !== undefined ? m[1] : "";
    if (this.operator === "=") {
      this.operator = "";
    }

    if (!m[2]) {
      this.semver = ANY;
    } else {
      this.semver = new SemVer(m[2], { loose: this.options.loose, includeBuild: this.options.includeBuild });
    }
  }

  toString() {
    return this.value;
  }

  test(version: SemVer | string | typeof ANY) {
    if (this.semver === ANY || version === ANY) {
      return true;
    }

    if (typeof version === "string") {
      try {
        version = new SemVer(version, this.options);
      } catch {
        return false;
      }
    }

    return cmp(version, this.operator, this.semver, this.options);
  }

  intersects(comp: Comparator, options?: OptionsOrLoose) {
    if (!(comp instanceof Comparator)) {
      throw new TypeError("a Comparator is required");
    }

    if (this.operator === "") {
      if (this.value === "") {
        return true;
      }
      return new Range(comp.value, options).test(this.value);
    } else if (comp.operator === "") {
      if (comp.value === "") {
        return true;
      }
      return new Range(this.value, options).test(comp.semver);
    }

    const parsedOptions = parseOptions(options);

    if (parsedOptions.includePrerelease && (this.value === "<0.0.0-0" || comp.value === "<0.0.0-0")) {
      return false;
    }
    if (!parsedOptions.includePrerelease && (this.value.startsWith("<0.0.0") || comp.value.startsWith("<0.0.0"))) {
      return false;
    }

    if (this.operator.startsWith(">") && comp.operator.startsWith(">")) {
      return true;
    }
    if (this.operator.startsWith("<") && comp.operator.startsWith("<")) {
      return true;
    }
    const sameVersion =
      foldCase(this.semver.version, parsedOptions.ignoreCase) === foldCase(comp.semver.version, parsedOptions.ignoreCase);
    if (sameVersion && this.operator.includes("=") && comp.operator.includes("=")) {
      return true;
    }
    if (cmp(this.semver, "<", comp.semver, parsedOptions) && this.operator.startsWith(">") && comp.operator.startsWith("<")) {
      return true;
    }
    if (cmp(this.semver, ">", comp.semver, parsedOptions) && this.operator.startsWith("<") && comp.operator.startsWith(">")) {
      return true;
    }
    return false;
  }
}
