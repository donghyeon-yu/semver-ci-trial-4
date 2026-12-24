import { Comparator } from "semver/classes/comparator";
import { Range } from "semver/classes/range";
import { SemVer } from "semver/classes/semver";
import { gt } from "semver/functions/gt";
import { gte } from "semver/functions/gte";
import { lt } from "semver/functions/lt";
import { lte } from "semver/functions/lte";
import { satisfies } from "semver/functions/satisfies";
import type { OptionsOrLoose } from "semver/internal/parse-options";

const { ANY } = Comparator;

export const outside = (version: SemVer | string, range: Range | string, hilo: string, options?: OptionsOrLoose) => {
  version = new SemVer(version, options);
  range = new Range(range, options);
  const { ignoreCase, includeBuild } = version;

  let gtfn, ltefn, ltfn, comp, ecomp;
  switch (hilo) {
    case ">":
      gtfn = gt;
      ltefn = lte;
      ltfn = lt;
      comp = ">";
      ecomp = ">=";
      break;
    case "<":
      gtfn = lt;
      ltefn = gte;
      ltfn = gt;
      comp = "<";
      ecomp = "<=";
      break;
    default:
      throw new TypeError('Must provide a hilo val of "<" or ">"');
  }

  if (satisfies(version, range, options)) {
    return false;
  }

  for (let i = 0; i < range.set.length; ++i) {
    const comparators = range.set[i];

    let high = null;
    let low = null;

    comparators.forEach((comparator) => {
      if (comparator.semver === ANY) {
        comparator = new Comparator(">=0.0.0");
      }
      high = high || comparator;
      low = low || comparator;
      if (gtfn(comparator.semver, high.semver, options)) {
        high = comparator;
      } else if (ltfn(comparator.semver, low.semver, options)) {
        low = comparator;
      }
    });

    if (high.operator === comp || high.operator === ecomp) {
      return false;
    }

    if ((!low.operator || low.operator === comp) && ltefn(version, low.semver, { ignoreCase, includeBuild })) {
      return false;
    } else if (low.operator === ecomp && ltfn(version, low.semver, { ignoreCase, includeBuild })) {
      return false;
    }
  }
  return true;
};
