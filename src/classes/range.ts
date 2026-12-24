import { Comparator } from "semver/classes/comparator";
import { SemVer } from "semver/classes/semver";
import { compare } from "semver/functions/compare";
import { FLAG_IGNORE_CASE, FLAG_INCLUDE_BUILD, FLAG_INCLUDE_PRERELEASE, FLAG_LOOSE } from "semver/internal/constants";
import { LRUCache } from "semver/internal/lrucache";
import { parseOptions } from "semver/internal/parse-options";
import type { Options, OptionsOrLoose } from "semver/internal/parse-options";
import { caretTrimReplace, commaReplace, safeRe as re, src, t, tildeTrimReplace } from "semver/internal/re";
import { trimComparatorWhitespace } from "semver/internal/trim-comparator-whitespace";

const SPACE_CHARACTERS = /\s+/g;

export class Range {
  declare options: Options;
  declare loose: boolean;
  declare includePrerelease: boolean;
  declare ignoreCase: boolean;
  declare includeBuild: boolean;
  declare raw: string;
  declare set: Comparator[][];
  declare formatted: string | undefined;

  constructor(range: Range | Comparator | string, options?: OptionsOrLoose) {
    const parsedOptions = parseOptions(options);

    if (range instanceof Range) {
      if (
        range.loose === !!parsedOptions.loose &&
        range.includePrerelease === !!parsedOptions.includePrerelease &&
        range.ignoreCase === !!parsedOptions.ignoreCase &&
        range.includeBuild === !!parsedOptions.includeBuild
      ) {
        return range;
      } else {
        return new Range(range.raw, parsedOptions);
      }
    }

    if (range instanceof Comparator) {
      this.raw = range.value;
      this.set = [[range]];
      this.formatted = undefined;
      return this;
    }

    this.options = parsedOptions;
    this.loose = !!parsedOptions.loose;
    this.includePrerelease = !!parsedOptions.includePrerelease;
    this.ignoreCase = !!parsedOptions.ignoreCase;
    this.includeBuild = !!parsedOptions.includeBuild;

    this.raw = range.trim().replace(SPACE_CHARACTERS, " ");

    this.set = this.raw
      .split("||")
      .flatMap((r) => this.parsePart(r.trim()))
      .filter((c) => c.length);

    if (!this.set.length) {
      throw new TypeError(`Invalid SemVer Range: ${this.raw}`);
    }

    if (this.set.length > 1) {
      const first = this.set[0];
      this.set = this.set.filter((c) => !isNullSet(c[0]));
      if (this.set.length === 0) {
        this.set = [first];
      } else if (this.set.length > 1) {
        for (const c of this.set) {
          if (c.length === 1 && isAny(c[0])) {
            this.set = [c];
            break;
          }
        }
      }
    }

    this.formatted = undefined;
  }

  get range() {
    if (this.formatted === undefined) {
      this.formatted = "";
      for (let i = 0; i < this.set.length; i++) {
        if (i > 0) {
          this.formatted += "||";
        }
        const comps = this.set[i];
        for (let k = 0; k < comps.length; k++) {
          if (k > 0) {
            this.formatted += " ";
          }
          this.formatted += comps[k].toString().trim();
        }
      }
    }
    return this.formatted;
  }

  format() {
    return this.range;
  }

  toString() {
    return this.range;
  }

  parsePart(part: string) {
    part = part.replace(re[t.COMMA], commaReplace);

    const exclusions: string[] = [];
    const rest = removeBuilds(part, this.options).replace(
      re[this.options.loose ? t.EXCLUSIONLOOSE : t.EXCLUSION],
      (exclusion: string, M: string, m: string, p: string, pr: string, b: string) => {
        if (invalidXRangeOrder(M, m, p)) {
          return exclusion;
        }
        const partial = [M, m, p].filter((id) => id !== undefined).join(".");
        exclusions.push(`${partial}${pr ? `-${pr}` : ""}${b ? `+${b}` : ""}`);
        return "";
      }
    );

    if (!exclusions.length) {
      return [this.parseRange(part)];
    }

    let sets = [this.parseRange(rest.trim())];
    for (const excluded of exclusions) {
      const sides = [this.parseRange(`<${excluded}`), this.parseRange(`>${excluded}`)];
      sets = sets
        .flatMap((set) => sides.map((side) => tightenSet([...set, ...side])))
        .filter((set) => set.length);
    }
    return sets.length ? sets : [this.parseRange("<0.0.0-0")];
  }

  parseRange(range: string) {
    range = removeBuilds(range, this.options);

    const memoOpts =
      (this.options.includePrerelease ? FLAG_INCLUDE_PRERELEASE : 0) |
      (this.options.loose ? FLAG_LOOSE : 0) |
      (this.options.ignoreCase ? FLAG_IGNORE_CASE : 0) |
      (this.options.includeBuild ? FLAG_INCLUDE_BUILD : 0);
    const memoKey = memoOpts + ":" + range;
    const cached = cache.get(memoKey);
    if (cached) {
      return cached;
    }

    const loose = this.options.loose;
    const hr = loose ? re[t.HYPHENRANGELOOSE] : re[t.HYPHENRANGE];
    range = range.replace(hr, hyphenReplace(this.options.includePrerelease));

    range = trimComparatorWhitespace(range);

    range = range.replace(re[t.TILDETRIM], tildeTrimReplace);

    range = range.replace(re[t.CARETTRIM], caretTrimReplace);

    let rangeList = range
      .split(" ")
      .map((comp) => parseComparator(comp, this.options))
      .join(" ")
      .split(/\s+/)
      .map((comp) => replaceGTE0(comp, this.options));

    if (loose) {
      rangeList = rangeList.filter((comp) => {
        return !!comp.match(re[t.COMPARATORLOOSE]);
      });
    }

    const rangeMap = new Map<string, Comparator>();
    const comparators = rangeList.map((comp) => new Comparator(comp, this.options));
    for (const comp of comparators) {
      if (isNullSet(comp)) {
        return [comp];
      }
      rangeMap.set(comp.value, comp);
    }
    if (rangeMap.size > 1 && rangeMap.has("")) {
      rangeMap.delete("");
    }

    const result = [...rangeMap.values()];
    cache.set(memoKey, result);
    return result;
  }

  intersects(range: Range, options?: OptionsOrLoose) {
    if (!(range instanceof Range)) {
      throw new TypeError("a Range is required");
    }

    return this.set.some((thisComparators) => {
      return (
        isSatisfiable(thisComparators, options) &&
        range.set.some((rangeComparators) => {
          return (
            isSatisfiable(rangeComparators, options) &&
            thisComparators.every((thisComparator) => {
              return rangeComparators.every((rangeComparator) => {
                return thisComparator.intersects(rangeComparator, options);
              });
            })
          );
        })
      );
    });
  }

  test(version: SemVer | string) {
    if (!version) {
      return false;
    }

    if (typeof version === "string") {
      try {
        version = new SemVer(version, this.options);
      } catch {
        return false;
      }
    }

    for (let i = 0; i < this.set.length; i++) {
      if (testSet(this.set[i], version, this.options)) {
        return true;
      }
    }
    return false;
  }
}

const cache = new LRUCache<string, Comparator[]>();

const BUILDSTRIPRE = new RegExp(src[t.BUILD], "g");

const BUILD_OF_A_SHORT_PARTIAL = new RegExp(
  `((?:^|\\s)[!<>=~^v]*(?:${src[t.XRANGEIDENTIFIERLOOSE]})(?:\\.(?:${src[t.XRANGEIDENTIFIERLOOSE]}))?)${src[t.BUILD]}`,
  "g"
);

const removeBuilds = (range: string, options: Options) =>
  options.includeBuild ? range.replace(BUILD_OF_A_SHORT_PARTIAL, "$1") : range.replace(BUILDSTRIPRE, "");

const isNullSet = (c: Comparator) => c.value === "<0.0.0-0";

const isAny = (c: Comparator) => c.value === "";

const tightestBound = (comparators: Comparator[], direction: "<" | ">") => {
  let tightest: Comparator | undefined;
  for (const c of comparators.filter(({ operator }) => operator.startsWith(direction))) {
    const order = tightest ? compare(c.semver, tightest.semver, c.options) : 0;
    const isTighter = direction === ">" ? order > 0 : order < 0;
    if (!tightest || isTighter || (order === 0 && c.operator === direction)) {
      tightest = c;
    }
  }
  return tightest;
};

const tightenSet = (comparators: Comparator[]) => {
  const exact = comparators.find((c) => c.operator === "" && !isAny(c));
  if (exact) {
    return comparators.every((c) => c.test(exact.semver)) ? [exact] : [];
  }

  const lower = tightestBound(comparators, ">");
  const upper = tightestBound(comparators, "<");
  if (upper && isNullSet(upper)) {
    return [];
  }
  if (lower && upper) {
    const order = compare(lower.semver, upper.semver, lower.options);
    const admitsOneVersion = lower.operator === ">=" && upper.operator === "<=";
    if (order > 0 || (order === 0 && !admitsOneVersion)) {
      return [];
    }
  }
  return [lower, upper].filter((c) => c !== undefined);
};

const isSatisfiable = (comparators: Comparator[], options?: OptionsOrLoose) => {
  let result = true;
  const remainingComparators = comparators.slice();
  let testComparator = remainingComparators.pop();

  while (result && remainingComparators.length) {
    result = remainingComparators.every((otherComparator) => {
      return testComparator.intersects(otherComparator, options);
    });

    testComparator = remainingComparators.pop();
  }

  return result;
};

const parseComparator = (comp: string, options: Options) => {
  if (!options.includeBuild) {
    comp = comp.replace(re[t.BUILD], "");
  }
  comp = replacePrereleaseWildcard(comp, options);
  comp = replaceCarets(comp, options);
  comp = replaceTildes(comp, options);
  comp = replaceXRanges(comp, options);
  comp = replaceStars(comp);
  return comp;
};

const isNumericIdentifier = (identifier: string) => /^\d+$/.test(identifier);

const firstIdentifierAfter = (identifier: string) =>
  isNumericIdentifier(identifier) ? String(BigInt(identifier) + 1n) : `${identifier}-`;

const firstVersionPastWildcard = (release: string, beginning: string) => {
  if (beginning === "") {
    return release;
  }
  const identifiers = beginning.slice(0, -1).split(".");
  const last = identifiers.pop();
  return `${release}-${[...identifiers, firstIdentifierAfter(last)].join(".")}`;
};

const replacePrereleaseWildcard = (comp: string, options: Options) => {
  const wildcard = comp
    .replace(re[t.BUILD], "")
    .match(options.loose ? re[t.PRERELEASEWILDCARDLOOSE] : re[t.PRERELEASEWILDCARD]);
  if (!wildcard) {
    return comp;
  }
  const operator = wildcard[1];
  const release = wildcard[2];
  const beginning = wildcard[6];
  const lowest = `${release}-${beginning}0`;
  const firstPast = firstVersionPastWildcard(release, beginning);

  switch (operator) {
    case "":
    case "=":
      return `>=${lowest} <${firstPast}`;
    case ">":
      return `>=${firstPast}`;
    case "<=":
      return `<${firstPast}`;
    default:
      return `${operator}${lowest}`;
  }
};

const isX = (id: string | undefined) => !id || id.toLowerCase() === "x" || id === "*";

const invalidXRangeOrder = (M: string, m: string, p: string) => (isX(M) && !isX(m)) || (isX(m) && p && !isX(p));

const replaceTildes = (comp: string, options: Options) => {
  return comp
    .trim()
    .split(/\s+/)
    .map((c) => replaceTilde(c, options))
    .join(" ");
};

const replaceTilde = (comp: string, options: Options) => {
  const r = options.loose ? re[t.TILDELOOSE] : re[t.TILDE];
  const z = options.includePrerelease ? "-0" : "";
  return comp.replace(r, (_: string, M: string, m: string, p: string, pr: string, b: string) => {
    const build = b ? `+${b}` : "";
    let ret;

    if (isX(M)) {
      ret = "";
    } else if (isX(m)) {
      ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
    } else if (isX(p)) {
      ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
    } else if (pr) {
      ret = `>=${M}.${m}.${p}-${pr}${build} <${M}.${+m + 1}.0-0`;
    } else {
      ret = `>=${M}.${m}.${p}${build} <${M}.${+m + 1}.0-0`;
    }

    return ret;
  });
};

const replaceCarets = (comp: string, options: Options) => {
  return comp
    .trim()
    .split(/\s+/)
    .map((c) => replaceCaret(c, options))
    .join(" ");
};

const replaceCaret = (comp: string, options: Options) => {
  const r = options.loose ? re[t.CARETLOOSE] : re[t.CARET];
  const z = options.includePrerelease ? "-0" : "";
  return comp.replace(r, (_: string, M: string, m: string, p: string, pr: string, b: string) => {
    const build = b ? `+${b}` : "";
    let ret;

    if (isX(M)) {
      ret = "";
    } else if (isX(m)) {
      ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
    } else if (isX(p)) {
      if (M === "0") {
        ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
      } else {
        ret = `>=${M}.${m}.0${z} <${+M + 1}.0.0-0`;
      }
    } else if (pr) {
      if (M === "0") {
        if (m === "0") {
          ret = `>=${M}.${m}.${p}-${pr}${build} <${M}.${m}.${+p + 1}-0`;
        } else {
          ret = `>=${M}.${m}.${p}-${pr}${build} <${M}.${+m + 1}.0-0`;
        }
      } else {
        ret = `>=${M}.${m}.${p}-${pr}${build} <${+M + 1}.0.0-0`;
      }
    } else {
      if (M === "0") {
        if (m === "0") {
          ret = `>=${M}.${m}.${p}${build} <${M}.${m}.${+p + 1}-0`;
        } else {
          ret = `>=${M}.${m}.${p}${build} <${M}.${+m + 1}.0-0`;
        }
      } else {
        ret = `>=${M}.${m}.${p}${build} <${+M + 1}.0.0-0`;
      }
    }

    return ret;
  });
};

const replaceXRanges = (comp: string, options: Options) => {
  return comp
    .split(/\s+/)
    .map((c) => replaceXRange(c, options))
    .join(" ");
};

const replaceXRange = (comp: string, options: Options) => {
  comp = comp.trim();
  const r = options.loose ? re[t.XRANGELOOSE] : re[t.XRANGE];
  return comp.replace(r, (ret: string, gtlt: string, M: string, m: string, p: string, pr: string) => {
    if (invalidXRangeOrder(M, m, p)) {
      return comp;
    }

    const xM = isX(M);
    const xm = xM || isX(m);
    const xp = xm || isX(p);
    const anyX = xp;

    if (gtlt === "=" && anyX) {
      gtlt = "";
    }

    pr = options.includePrerelease ? "-0" : "";

    if (xM) {
      if (gtlt === ">" || gtlt === "<") {
        ret = "<0.0.0-0";
      } else {
        ret = "*";
      }
    } else if (gtlt && anyX) {
      if (xm) {
        m = "0";
      }
      p = "0";

      if (gtlt === ">") {
        gtlt = ">=";
        if (xm) {
          M = String(+M + 1);
          m = "0";
          p = "0";
        } else {
          m = String(+m + 1);
          p = "0";
        }
      } else if (gtlt === "<=") {
        gtlt = "<";
        if (xm) {
          M = String(+M + 1);
        } else {
          m = String(+m + 1);
        }
      }

      if (gtlt === "<") {
        pr = "-0";
      }

      ret = `${gtlt + M}.${m}.${p}${pr}`;
    } else if (xm) {
      ret = `>=${M}.0.0${pr} <${+M + 1}.0.0-0`;
    } else if (xp) {
      ret = `>=${M}.${m}.0${pr} <${M}.${+m + 1}.0-0`;
    }

    return ret;
  });
};

const replaceStars = (comp: string) => {
  return comp.trim().replace(re[t.STAR], "");
};

const replaceGTE0 = (comp: string, options: Options) => {
  return comp.trim().replace(re[options.includePrerelease ? t.GTE0PRE : t.GTE0], "");
};

const hyphenReplace =
  (incPr: boolean | undefined) =>
  (
    $0: string,
    from: string,
    fM: string,
    fm: string,
    fp: string,
    fpr: string,
    fb: string,
    to: string,
    tM: string,
    tm: string,
    tp: string,
    tpr: string,
    tb: string
  ) => {
    if (isX(fM)) {
      from = "";
    } else if (isX(fm)) {
      from = `>=${fM}.0.0${incPr ? "-0" : ""}`;
    } else if (isX(fp)) {
      from = `>=${fM}.${fm}.0${incPr ? "-0" : ""}`;
    } else if (fpr || fb) {
      from = `>=${from}`;
    } else {
      from = `>=${from}${incPr ? "-0" : ""}`;
    }

    if (isX(tM)) {
      to = "";
    } else if (isX(tm)) {
      to = `<${+tM + 1}.0.0-0`;
    } else if (isX(tp)) {
      to = `<${tM}.${+tm + 1}.0-0`;
    } else if (tpr || tb) {
      to = `<=${tM}.${tm}.${tp}${tpr ? `-${tpr}` : ""}${tb ? `+${tb}` : ""}`;
    } else if (incPr) {
      to = `<${tM}.${tm}.${+tp + 1}-0`;
    } else {
      to = `<=${to}`;
    }

    return `${from} ${to}`.trim();
  };

const testSet = (set: Comparator[], version: SemVer, options: Options) => {
  for (let i = 0; i < set.length; i++) {
    if (!set[i].test(version)) {
      return false;
    }
  }

  if (version.prerelease.length && !options.includePrerelease) {
    for (let i = 0; i < set.length; i++) {
      const allowed = set[i].semver;
      if (allowed === Comparator.ANY) {
        continue;
      }

      if (allowed.prerelease.length > 0) {
        if (allowed.major === version.major && allowed.minor === version.minor && allowed.patch === version.patch) {
          return true;
        }
      }
    }

    return false;
  }

  return true;
};
